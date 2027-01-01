import type { Compass } from "./strings";
import type { Position } from "geojson";

import type { LngLat } from "./geo";
import type { HazardCollection } from "./schema";

/**
 * The nearest ground the model does not flood.
 *
 * The map has always been able to say how deep the water gets where you are.
 * It has never been able to say the next thing anyone asks, which is which way
 * to walk. This answers that from the polygons already on screen — no new
 * data, no service, and it works with the network down.
 *
 * WHAT IT IS NOT: a route, and not a safe place. It is the closest point that
 * falls outside the modelled footprint for the scenario being viewed, in a
 * straight line, ignoring rivers, walls and everything else between here and
 * there. Higher and safer ground may be further away, and an evacuation centre
 * is a decision for the barangay, not for a straight line on a map. The UI has
 * to keep saying so.
 */

const M_PER_DEG_LAT = 110_574;
const M_PER_DEG_LNG = 111_320;

type Indexed = {
  /** [west, south, east, north] */
  bbox: [number, number, number, number];
  rings: Position[][];
  feature: GeoJSON.Feature;
  /** edges by the strip of latitude they cross, built on first use */
  rows?: Map<number, number[]>;
};

/** ~55 m strips. */
const ROW_DEG = 0.0005;

/**
 * ringsContain, reading only the edges level with the point.
 *
 * The largest zones run to tens of thousands of edges, and walking all of them
 * for every building froze the page for seconds. Counting crossings over every
 * ring at once handles the holes: inside one is an even count.
 */
function contains(p: Indexed, lng: number, lat: number): boolean {
  if (!p.rows) {
    p.rows = new Map();
    for (const ring of p.rings) {
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [ax = 0, ay = 0] = ring[i] ?? [];
        const [bx = 0, by = 0] = ring[j] ?? [];
        const last = Math.floor(Math.max(ay, by) / ROW_DEG);
        for (let row = Math.floor(Math.min(ay, by) / ROW_DEG); row <= last; row++) {
          const edges = p.rows.get(row);
          if (edges) edges.push(ax, ay, bx, by);
          else p.rows.set(row, [ax, ay, bx, by]);
        }
      }
    }
  }

  const edges = p.rows.get(Math.floor(lat / ROW_DEG)) ?? [];
  let inside = false;
  for (let i = 0; i < edges.length; i += 4) {
    const ax = edges[i]!;
    const ay = edges[i + 1]!;
    const bx = edges[i + 2]!;
    const by = edges[i + 3]!;
    if (ay > lat !== by > lat && lng < ((bx - ax) * (lat - ay)) / (by - ay) + ax) {
      inside = !inside;
    }
  }
  return inside;
}

/** ~550 m: small enough to leave a few candidates, large enough to be cheap. */
const CELL_DEG = 0.005;
const cellKey = (cx: number, cy: number) => cx * 100_000 + cy;

/**
 * Every polygon filed under the grid cells its box touches, built once per
 * dataset.
 *
 * Colouring the buildings on screen asks "what zone is this in" some twenty
 * thousand times, against ten thousand polygons.
 */
const indexCache = new WeakMap<GeoJSON.FeatureCollection, Map<number, Indexed[]>>();

function indexOf(fc: GeoJSON.FeatureCollection): Map<number, Indexed[]> {
  const hit = indexCache.get(fc);
  if (hit) return hit;

  const grid = new Map<number, Indexed[]>();
  for (const feature of fc.features) {
    const g = feature.geometry;
    const polygons: Position[][][] =
      g?.type === "Polygon"
        ? [g.coordinates]
        : g?.type === "MultiPolygon"
          ? g.coordinates
          : [];
    for (const rings of polygons) {
      const outer = rings[0];
      if (!outer?.length) continue;

      let w = Infinity;
      let s = Infinity;
      let e = -Infinity;
      let n = -Infinity;
      for (const p of outer) {
        const x = p[0] ?? 0;
        const y = p[1] ?? 0;
        if (x < w) w = x;
        if (x > e) e = x;
        if (y < s) s = y;
        if (y > n) n = y;
      }
      const entry: Indexed = { bbox: [w, s, e, n], rings, feature };
      for (let cx = Math.floor(w / CELL_DEG); cx <= Math.floor(e / CELL_DEG); cx++) {
        for (let cy = Math.floor(s / CELL_DEG); cy <= Math.floor(n / CELL_DEG); cy++) {
          const key = cellKey(cx, cy);
          const cell = grid.get(key);
          if (cell) cell.push(entry);
          else grid.set(key, [entry]);
        }
      }
    }
  }

  indexCache.set(fc, grid);
  return grid;
}

/** Every feature containing this point, holes accounted for. */
export function featuresAt(
  fc: GeoJSON.FeatureCollection,
  [lng, lat]: LngLat,
): GeoJSON.Feature[] {
  const cell = indexOf(fc).get(
    cellKey(Math.floor(lng / CELL_DEG), Math.floor(lat / CELL_DEG)),
  );
  return (cell ?? [])
    .filter((p) => {
      const [w, s, e, n] = p.bbox;
      return lng >= w && lng <= e && lat >= s && lat <= n && contains(p, lng, lat);
    })
    .map((p) => p.feature);
}

/** Ray casting, on one ring. */
function inRing(ring: Position[], lng: number, lat: number): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i];
    const b = ring[j];
    if (!a || !b) continue;
    const ax = a[0] ?? 0;
    const ay = a[1] ?? 0;
    const bx = b[0] ?? 0;
    const by = b[1] ?? 0;
    if (ay > lat !== by > lat && lng < ((bx - ax) * (lat - ay)) / (by - ay) + ax) {
      inside = !inside;
    }
  }
  return inside;
}

/** Is this point inside any modelled flood zone? */
export function isFlooded(fc: HazardCollection, at: LngLat): boolean {
  return featuresAt(fc, at).length > 0;
}

/** Is this point inside these rings, holes accounted for? */
export function ringsContain(
  rings: Position[][],
  lng: number,
  lat: number,
): boolean {
  const outer = rings[0];
  if (!outer || !inRing(outer, lng, lat)) return false;
  for (let i = 1; i < rings.length; i++) {
    const hole = rings[i];
    if (hole && inRing(hole, lng, lat)) return false;
  }
  return true;
}

/**
 * Some point inside these rings.
 *
 * Needed because a tap on the map does not necessarily land inside the polygon
 * it selected. With depth extrusion on — the default — a zone is drawn as a
 * volume standing up to sixty metres tall, and at a 52° pitch you are looking
 * at its side. The tap hits the rendered wall; `lngLat` is the ground beneath
 * the cursor, which can be well outside the footprint. Measuring "the way out"
 * from there reported that you were already out of the water, which is exactly
 * wrong for someone standing in it.
 *
 * The average vertex is inside for the long thin shapes this data is made of;
 * the first vertex is the fallback for the ones where it is not.
 */
export function representativePoint(rings: Position[][]): LngLat | null {
  const outer = rings[0];
  if (!outer?.length) return null;

  let x = 0;
  let y = 0;
  for (const p of outer) {
    x += p[0] ?? 0;
    y += p[1] ?? 0;
  }
  const mean: LngLat = [x / outer.length, y / outer.length];
  if (ringsContain(rings, mean[0], mean[1])) return mean;

  const first = outer[0];
  return first ? [first[0] ?? 0, first[1] ?? 0] : null;
}

export type SafeGround = {
  center: LngLat;
  /** straight-line distance, metres */
  meters: number;
  /** compass point, e.g. "north-east" */
  direction: Compass;
};

const COMPASS: Compass[] = [
  "north",
  "north-east",
  "east",
  "south-east",
  "south",
  "south-west",
  "west",
  "north-west",
];

/**
 * Search outwards in rings until a sample lands outside the footprint.
 *
 * Sixteen bearings at a hundred-metre step: fine enough that the answer is
 * useful on foot, coarse enough to stay instant. Nearest ring first, so the
 * first hit is the nearest.
 */
export function nearestSafeGround(
  fc: HazardCollection,
  from: LngLat,
  maxMeters = 4000,
): SafeGround | null {
  if (fc.features.length === 0) return null;
  if (!isFlooded(fc, from)) return null; // already out of it

  const [lng, lat] = from;
  const cosLat = Math.cos((lat * Math.PI) / 180);
  const bearings = 16;

  for (let r = 100; r <= maxMeters; r += 100) {
    for (let b = 0; b < bearings; b++) {
      const theta = (b / bearings) * 2 * Math.PI;
      const dLat = (r * Math.cos(theta)) / M_PER_DEG_LAT;
      const dLng = (r * Math.sin(theta)) / (M_PER_DEG_LNG * cosLat);
      const point: LngLat = [lng + dLng, lat + dLat];
      if (isFlooded(fc, point)) continue;

      const degrees = (theta * 180) / Math.PI;
      const index = Math.round(degrees / 45) % 8;
      return {
        center: point,
        meters: r,
        direction: COMPASS[index] ?? "nearby",
      };
    }
  }

  return null;
}

/** "600 m" / "1.2 km" — walking distances, read at a glance. */
export function formatDistance(meters: number): string {
  // rounded: these arrive as floats from the distance maths, and "94.07231703
  // m west" is not how anyone says it
  if (meters < 1000) return `${Math.round(meters / 10) * 10} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}
