import { formatArea } from "@davflood/hazard/footprint";
import type { Footprint } from "@davflood/hazard/footprint";
import type { Scenario } from "@davflood/hazard/scenarios";

import { fill } from "@davflood/hazard/strings";

import { DepthGauge } from "@/components/map/depth-gauge";
import { useStrings } from "@/lib/locale";

type Props = {
  /** measured once by the route — the collapsed mobile sheet reports it too */
  footprint: Footprint;
  scenario: Scenario;
  /** the overlay is switched off on the map, so this is describing something invisible */
  dimmed?: boolean;
};

/**
 * The city-scale reading: how much of Davao floods under the chosen scenario,
 * and how that footprint splits across the three depth bands.
 *
 * This is the legend and the summary in one block, deliberately. They were two
 * sections saying half a thing each — the swatch table explained what the
 * colours meant but not how much of the city wore them, and the scenario blurb
 * described "a bigger footprint" without ever showing one. Together they turn
 * the 5/25/100 switch from a setting into a visible consequence.
 *
 * Colour is never the only channel: every row carries its depth band and its
 * share as text.
 */
export function CityReading({ footprint: fp, scenario, dimmed = false }: Props) {
  const ready = fp.zones > 0;
  const { ui } = useStrings();
  const storm = fill(ui.yearStorm, { n: scenario.years });

  return (
    <section
      aria-label={ui.cityAria}
      className={`px-5 pt-4.5 pb-5 transition-opacity ${dimmed ? "opacity-45" : ""}`}
    >
      <p className="text-ink-dim text-[12px]" data-numeric>
        {storm}, {fill(ui.chanceAYear, { p: scenario.annualChance })}
      </p>

      {/* The headline is the number. The sentence is still all there for a
          screen reader — it just no longer has to be read to be understood. */}
      <p className="mt-2">
        {ready ? (
          <>
            <span
              data-numeric
              className="text-ink text-[40px] leading-none font-semibold tracking-[-0.04em]"
            >
              {formatArea(fp.totalKm2)}
            </span>
            <span className="text-ink-dim ml-1 text-[17px] font-medium">km²</span>
            <span className="text-ink-dim mt-1.5 block text-[13px]">
              {ui.cityFloods}
              <span className="sr-only"> · {storm}</span>
            </span>
          </>
        ) : (
          <span className="text-ink-dim text-[13px]">
            {fill(ui.measuring, { n: scenario.years })}
          </span>
        )}
      </p>

      <DepthGauge km2={ready ? fp.km2 : null} />

      {dimmed && (
        <p className="text-ink-dim mt-4 text-[11px]">
          {ui.overlayOff}
        </p>
      )}
    </section>
  );
}
