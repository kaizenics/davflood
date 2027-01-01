import { zoneAt } from "@davflood/hazard/place";
import {
  BUILDING_MIN_ZOOM,
  SOURCE_BASEMAP,
  SOURCE_BUILDINGS,
  SOURCE_TERRAIN,
} from "@davflood/hazard/style";
import type * as maplibregl from "maplibre-gl";

import type { PhotoBuildings } from "@/components/map/photo-buildings";

/** Most buildings here have no mapped height; a single storey stands in. */
const MIN_HEIGHT_M = 4;

/**
 * Keeps the building layer filled with what is on screen, each building
 * carrying the flood band at its centre.
 *
 * The colour is the modelled depth of the ground a building stands on. It
 * knows nothing about raised floors or upper storeys, and the UI says so.
 *
 * Only what is in view is held, so a long session does not grow. Returns the
 * function that stops it.
 */
export function trackBuildings(
  m: maplibregl.Map,
  hazard: GeoJSON.FeatureCollection,
  /** draws the same buildings with their own roofs, on the satellite map */
  photo: PhotoBuildings | null,
): () => void {
  let stale = true;

  const markStale = () => {
    stale = true;
  };
  const onSource = (e: maplibregl.MapSourceDataEvent) => {
    // terrain too: the photo buildings are placed at the height it reports
    if ((e.sourceId === SOURCE_BASEMAP || e.sourceId === SOURCE_TERRAIN) && e.tile) {
      stale = true;
    }
  };

  const update = () => {
    const src = m.getSource(SOURCE_BUILDINGS);
    if (!stale || !src || m.getZoom() < BUILDING_MIN_ZOOM) return;
    stale = false;

    const features: GeoJSON.Feature[] = [];
    for (const f of m.querySourceFeatures(SOURCE_BASEMAP, { sourceLayer: "building" })) {
      // distant tiles under a tilted camera carry merged blocks, with no height
      const height = Number(f.properties["render_height"]);
      if (!height) continue;
      const g = f.geometry;
      const polygons =
        g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : [];
      for (const coordinates of polygons) {
        const ring = coordinates[0];
        if (!ring?.length) continue;
        let lng = 0;
        let lat = 0;
        for (const p of ring) {
          lng += (p[0] ?? 0) / ring.length;
          lat += (p[1] ?? 0) / ring.length;
        }
        features.push({
          type: "Feature",
          properties: {
            hazard: zoneAt(hazard, [lng, lat])?.hazard ?? "none",
            height: Math.max(height, MIN_HEIGHT_M),
            lng,
            lat,
          },
          geometry: { type: "Polygon", coordinates },
        });
      }
    }
    (src as maplibregl.GeoJSONSource).setData({ type: "FeatureCollection", features });
    photo?.setBuildings(features);
  };

  m.on("moveend", markStale);
  m.on("terrain", markStale);
  m.on("sourcedata", onSource);
  m.on("idle", update);
  update();
  return () => {
    m.off("moveend", markStale);
    m.off("terrain", markStale);
    m.off("sourcedata", onSource);
    m.off("idle", update);
  };
}
