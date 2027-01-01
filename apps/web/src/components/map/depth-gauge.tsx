import { formatArea } from "@davflood/hazard/footprint";
import type { HazardId } from "@davflood/hazard/tiers";
import { hazardTiers } from "@davflood/hazard/tiers";

import { hazardBg } from "@/lib/hazard-classes";
import { useStrings } from "@/lib/locale";

/** The top of each band at 1px to the centimetre: 0.5 m, 1.5 m, then past head height.
    Minimums, so a long translation grows its band instead of being cut off. */
const BAND_HEIGHT: Record<HazardId, string> = {
  low: "min-h-[50px]",
  medium: "min-h-[100px]",
  high: "min-h-[64px]",
};

/**
 * How a flooded area splits across the three depth bands, for the city or for
 * one barangay. Percentages are shares of the FLOODED area in both.
 *
 * Drawn to scale at 1px to the centimetre: the bands stack the way water does,
 * against a 1.65 m person. Height means depth, so each band's share is text.
 * Colour is never the only channel.
 */
export function DepthGauge({
  km2,
}: {
  /** km² in each band; null while it is still being measured */
  km2: Record<HazardId, number> | null;
}) {
  const { tiers } = useStrings();
  const total = km2 ? km2.low + km2.medium + km2.high : 0;

  return (
    <div className="text-on-haz relative mt-4 overflow-hidden rounded-2xl">
      <dl>
        {hazardTiers.toReversed().map((tier) => (
          <div
            key={tier.id}
            className={`${hazardBg[tier.id]} ${BAND_HEIGHT[tier.id]} flex items-center gap-2 py-1 pr-3.5 pl-20`}
          >
            <dt className="min-w-0 flex-1 text-[12.5px] leading-tight font-semibold">
              {tiers[tier.id].summary.replace(/\.$/, "")}
              <span className="block text-[11px] font-medium" data-numeric>
                {tier.depthShort}
                {km2 && `, ${formatArea(km2[tier.id])} km²`}
              </span>
            </dt>
            <dd className="shrink-0 text-[18px] font-semibold" data-numeric>
              {km2 && total > 0
                ? `${Math.round((km2[tier.id] / total) * 100)}%`
                : "—"}
            </dd>
          </div>
        ))}
      </dl>
      <svg
        viewBox="0 0 44 165"
        fill="currentColor"
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-5 h-[165px] w-11"
      >
        <circle cx="22" cy="12" r="11" />
        <path d="M10 27h24a8 8 0 0 1 8 8v47a4 4 0 0 1-8 0V43h-1v118a4 4 0 0 1-4 4h-1a4 4 0 0 1-4-4V95h-4v66a4 4 0 0 1-4 4h-1a4 4 0 0 1-4-4V43h-1v39a4 4 0 0 1-8 0V35a8 8 0 0 1 8-8z" />
      </svg>
    </div>
  );
}
