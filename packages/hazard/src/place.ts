import type { LngLat } from "./geo";
import { featuresAt } from "./safe-ground";
import { asHazardProperties } from "./schema";
import type { HazardProperties } from "./schema";

/**
 * A place someone cares about, and what the model says about it.
 *
 * The app has always been able to answer "how deep does it get *there*" for
 * a place you are currently pointing at. This is the same question asked
 * about a place you are not: your house, while you are at work on the other
 * side of the city and it is raining.
 */

export type SavedPlace = {
  /** what the person calls it — theirs to write, never ours to guess */
  label: string;
  center: LngLat;
  /** the barangay it landed in, recorded when it was saved */
  barangay: string | null;
  /** ISO date, so the UI can say how old the reading beside it is */
  savedOn: string;
};

/**
 * The zone containing this point, or null if the model leaves it dry. Where
 * bands overlap along an edge, the deepest one.
 *
 * Null is a real and good answer — "this scenario does not flood your place"
 * is the sentence most people are hoping for — so callers must render it
 * rather than treating it as missing data.
 */
export function zoneAt(
  fc: GeoJSON.FeatureCollection,
  at: LngLat,
): HazardProperties | null {
  return deepest(featuresAt(fc, at));
}

/** The most severe hazard zone among these features. */
export function deepest(
  features: { properties: unknown }[],
): HazardProperties | null {
  let worst: HazardProperties | null = null;
  for (const f of features) {
    const p = asHazardProperties(f.properties);
    if (p && (!worst || p.depth_min > worst.depth_min)) worst = p;
  }
  return worst;
}
