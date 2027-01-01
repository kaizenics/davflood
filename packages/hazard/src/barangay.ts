import { STRINGS, fill } from "./strings";
import type { Strings } from "./strings";
import { BARANGAY_PROFILES } from "./barangay-profiles";
import type { BarangayStat } from "./barangay-profiles";
import { barangays } from "./barangays";
import type { Barangay } from "./barangays";
import { scenarios } from "./scenarios";
/* imported as well as re-exported: `export ... from` forwards the name
   without binding it locally, and this module calls slugify itself */
import { slugify } from "./slug";
import type { ScenarioYears } from "./scenarios";
import type { HazardId } from "./tiers";

/**
 * One barangay, as a page.
 *
 * The city-wide map answers "where floods". This answers "what about mine",
 * which is the question almost everybody actually arrives with — and the one
 * a national hazard portal cannot answer without you already knowing how to
 * read a return period.
 */

export type BarangayProfile = {
  barangay: Barangay;
  slug: string;
  /** every scenario, in ascending severity */
  scenarios: {
    years: ScenarioYears;
    label: string;
    annualChance: string;
    stat: BarangayStat;
    /** deepest band present, or null when the model leaves it dry */
    worst: HazardId | null;
  }[];
  /** true when no scenario floods it at all */
  dryInEveryScenario: boolean;
  /**
   * The barangay's own area in km², or null when OpenStreetMap has only a
   * point for it.
   *
   * Null is also the signal that every `stat.share` on this profile is null,
   * and that the km² figures came from attributing nearby hazard polygons
   * rather than measuring inside a boundary — see ./barangay-profiles.ts. A
   * page showing these has to say which it is showing.
   */
  areaKm2: number | null;
};

/**
 * URL-safe name.
 *
 * Defined in ./slug.ts and re-exported here, where callers expect it. It had
 * to move because vite.config.ts needs slugs to seed prerendering, and
 * importing this module from a config file drags in the whole profile matrix.
 */
export { slugify };

const BY_SLUG = new Map<string, Barangay>(
  barangays.map((b) => [slugify(b.name), b]),
);

export function barangayBySlug(slug: string): Barangay | null {
  return BY_SLUG.get(slug) ?? null;
}

/** Every slug, for prerendering and for the sitemap. */
export function allBarangaySlugs(): string[] {
  return [...BY_SLUG.keys()];
}

function worstBand(stat: BarangayStat): HazardId | null {
  if (stat.high > 0) return "high";
  if (stat.medium > 0) return "medium";
  if (stat.low > 0) return "low";
  return null;
}

const EMPTY: BarangayStat = {
  low: 0,
  medium: 0,
  high: 0,
  total: 0,
  zones: 0,
  share: null,
};

export function profileFor(barangay: Barangay): BarangayProfile {
  const byScenario = BARANGAY_PROFILES[barangay.name];

  const rows = scenarios.map((s) => {
    const stat = byScenario?.[s.years] ?? EMPTY;
    return {
      years: s.years,
      label: s.label,
      annualChance: s.annualChance,
      stat,
      worst: worstBand(stat),
    };
  });

  return {
    barangay,
    slug: slugify(barangay.name),
    scenarios: rows,
    dryInEveryScenario: rows.every((r) => r.stat.total === 0),
    areaKm2: byScenario?.areaKm2 ?? null,
  };
}

/**
 * The one-line summary, which is also the meta description and the sentence
 * an AI assistant is most likely to lift.
 *
 * Written to be true standing alone, with no page around it: it names the
 * barangay, the city, the model and the scenario, because a passage quoted
 * out of context should not be able to become a claim about somewhere else.
 */
export function summaryFor(
  profile: BarangayProfile,
  t: Strings["summary"] = STRINGS.en.summary,
): string {
  const name = profile.barangay.name;

  if (profile.dryInEveryScenario) return fill(t.dry, { name });

  const worst = profile.scenarios[profile.scenarios.length - 1];
  const mild = profile.scenarios[0];
  if (!worst || !mild) return "";

  const km = (total: number) => total.toFixed(total < 1 ? 2 : 1);
  return fill(t.floods, {
    name,
    km: km(worst.stat.total),
    depth: t[worst.worst ?? "low"],
    mild:
      mild.stat.total > 0
        ? fill(t.mildFloods, { km: km(mild.stat.total) })
        : t.mildDry,
  });
}
