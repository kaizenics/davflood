import { barangayBySlug, profileFor } from "@davflood/hazard/barangay";
import { formatArea, formatShare } from "@davflood/hazard/footprint";
import type { ScenarioYears } from "@davflood/hazard/scenarios";
import { slugify } from "@davflood/hazard/slug";
import { fill } from "@davflood/hazard/strings";
import { hazardById } from "@davflood/hazard/tiers";
import { Link } from "@tanstack/react-router";
import { ChevronRight, Leaf, X } from "lucide-react";
import { useMemo } from "react";

import { DraftNotice } from "@/components/locale-controls";
import { DepthGauge } from "@/components/map/depth-gauge";
import { hazardText } from "@/lib/hazard-classes";
import { useStrings } from "@/lib/locale";

/**
 * What the model says about the barangay currently framed on the map.
 *
 * Picking a barangay used to mean leaving the map for a profile page, then
 * pressing a button to come back to the map. The list now flies the camera
 * straight there, which is what someone looking for their own barangay
 * wanted — but flying there and saying nothing traded one problem for
 * another, because the name on a pin is not an answer to "does it flood".
 * This is that answer. It takes the city's place in the reading slot, because
 * it is the same question asked of one barangay.
 *
 * Deliberately the SHORT version. The full page still exists, still carries
 * every scenario side by side, and is one tap away; this card answers the
 * scenario the map is currently set to and stops. Re-reads on every scenario
 * change, for the same reason SavedPlaceCard does — a barangay that stays dry
 * in a 5-year storm can be chest-deep in a 100-year one.
 */
export function BarangayCard({
  name,
  scenario,
  onClear,
}: {
  name: string;
  scenario: ScenarioYears;
  onClear?: () => void;
}) {
  const { barangay: t } = useStrings();
  const profile = useMemo(() => {
    const barangay = barangayBySlug(slugify(name));
    return barangay ? profileFor(barangay) : null;
  }, [name]);

  // a `b` in the URL that matches no barangay is a hand-edited link, not a
  // state worth rendering an error for
  if (!profile) return null;

  const row = profile.scenarios.find((s) => s.years === scenario);
  const stat = row?.stat;
  const worst = row?.worst ?? null;

  return (
    <div className="px-5 pt-4 pb-5">
      <div className="flex items-baseline gap-2">
        <p className="text-ink-dim text-[12px] font-semibold">{t.title}</p>
        {onClear && (
          <button
            type="button"
            onClick={onClear}
            aria-label={fill(t.clear, { name })}
            className="text-ink-dim hover:text-ink ml-auto -mr-1 flex size-5 shrink-0 items-center justify-center rounded transition"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      <p className="text-ink mt-1.5 flex items-center gap-2 text-[14px] leading-snug font-semibold">
        <Leaf className="text-tide size-4 shrink-0" aria-hidden="true" />
        <span className="min-w-0 truncate">{name}</span>
      </p>

      {stat && stat.total > 0 && worst ? (
        <>
          {/* The share leads when it exists, because "a third of it" is a
              scale a person holds in their head and "2.1 km²" is not. Where
              OSM has no boundary there is no share, and the area leads
              instead — see BARANGAYS_WITH_BOUNDARY in barangay-profiles. */}
          <p
            className={`${hazardText[worst]} mt-3 text-[40px] leading-none font-semibold tracking-[-0.04em]`}
            data-numeric
          >
            {stat.share !== null
              ? formatShare(stat.share)
              : `${formatArea(stat.total)} km²`}
          </p>
          <p className="text-ink-dim mt-2 text-[12px] leading-relaxed">
            {fill(stat.share !== null ? t.share : t.near, {
              name,
              n: scenario,
              km: formatArea(stat.total),
              area: formatArea(profile.areaKm2 ?? 0),
              depth: hazardById[worst].depthShort,
            })}
          </p>
          <DepthGauge km2={stat} />
        </>
      ) : (
        <p className="text-ink-dim mt-2.5 text-[12px] leading-relaxed">
          {fill(t.dry, { name, n: scenario })}
        </p>
      )}

      <Link
        to="/barangay/$slug"
        params={{ slug: profile.slug }}
        className="bg-raised text-ink-dim hover:text-ink hover:bg-lifted rounded-pill mt-3 flex w-fit items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium transition"
      >
        {t.everyStorm}
        <ChevronRight className="size-3.5" aria-hidden="true" />
      </Link>
      <DraftNotice compact />
    </div>
  );
}
