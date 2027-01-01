import { formatDepth } from "@davflood/hazard/schema";
import type { HazardProperties } from "@davflood/hazard/schema";
import { scenarioByYears } from "@davflood/hazard/scenarios";
import { directionsUrl } from "@davflood/hazard/evacuation";
import type { NearestSite } from "@davflood/hazard/evacuation";
import type { LngLat } from "@davflood/hazard/geo";
import { formatDistance } from "@davflood/hazard/safe-ground";
import type { SafeGround } from "@davflood/hazard/safe-ground";
import { Link } from "@tanstack/react-router";
import { fill } from "@davflood/hazard/strings";
import { ArrowLeft, MapPin, Mountain, Navigation, Phone } from "lucide-react";

import { ScenarioCompare } from "@/components/map/scenario-compare";
import { DraftNotice } from "@/components/locale-controls";
import { hazardText } from "@/lib/hazard-classes";
import { useStrings } from "@/lib/locale";

type Props = {
  zone: HazardProperties;
  /** where the tap landed — the origin every distance here is measured from */
  at?: LngLat | null;
  /** metres above sea level at `at`; null when the DEM could not answer */
  elevation?: number | null;
  onClose: () => void;
  /** nearest point outside the modelled footprint, if the tap was inside one */
  safeGround?: SafeGround | null;
  onShowSafeGround?: () => void;
  /** nearest public building the scenario does not flood */
  evacuation?: NearestSite | null;
  onShowEvacuation?: () => void;
  /** the barangay that closing returns to; the whole city when null */
  backTo?: string | null;
};

/**
 * The tapped zone — the same question the city reading answers, asked of one
 * place instead of the whole city. It takes over that slot rather than sitting
 * below it: this is the answer the user just asked for, and it used to render
 * six sections down, off the bottom of the panel.
 *
 * Order is deliberate: WHERE, HOW DEEP, WHAT IT MEANS, WHAT TO DO.
 *
 * The severity colour is load-bearing here — figure and label both
 * carry it — because this block is a hazard statement. Everything around it
 * stays on the brand accent for exactly the same reason.
 */
export function ZonePanel({
  zone,
  at,
  elevation,
  onClose,
  safeGround,
  onShowSafeGround,
  evacuation,
  onShowEvacuation,
  backTo,
}: Props) {
  const scenario = scenarioByYears[zone.scenario];

  /* The colours, the depths and the ordering come from the tier; the WORDS
     come from the reader's language. Keeping them apart is what lets the
     hazard model stay one thing while the copy is three. */
  const t = useStrings();
  const band = t.tiers[zone.hazard];

  return (
    <section
      aria-label={`Selected zone in Barangay ${zone.barangay}`}
      className="px-5 pt-4 pb-5"
    >
      <button
        type="button"
        onClick={onClose}
        className="text-ink-dim hover:text-ink -ml-1 flex items-center gap-1.5 rounded px-1 py-0.5 text-[11px] font-medium transition"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        Back to {backTo ? `Brgy. ${backTo}` : "the whole city"}
      </button>

      <h2 className="text-ink mt-2 text-[15px] leading-snug font-semibold text-balance">
        Brgy. {zone.barangay}
      </h2>

      {/* the number people actually came for */}
      <p
        className={`${hazardText[zone.hazard]} mt-3 text-[30px] leading-none font-semibold tracking-tight`}
        data-numeric
      >
        {formatDepth(zone)}
      </p>
      <p
        className={`${hazardText[zone.hazard]} mt-1.5 text-[12.5px] font-semibold`}
      >
        {band.summary.replace(/\.$/, "")} · {band.name}
      </p>

      <p className="text-ink-dim mt-1 text-[11px]">
        In a {scenario.label} storm · {scenario.annualChance} chance in any
        given year
      </p>

      {/* The one number on this panel a resident can check against what they
          already know. Somebody who walks this street every day knows roughly
          how high it sits, and a model that agrees with them earns the right
          to be believed about the part they cannot see. Absent rather than
          zero when the DEM has no answer — zero is a real elevation here. */}
      {elevation !== null && elevation !== undefined && (
        <div className="mt-4">
          <p className="text-ink flex items-center gap-1.5 text-[12px] font-medium">
            <Mountain
              className="text-ink-dim size-3.5 shrink-0"
              aria-hidden="true"
            />
            <span data-numeric>
              {elevation < 0.5
                ? t.elevation.seaLevel
                : fill(t.elevation.label, { m: Math.round(elevation) })}
            </span>
          </p>
          <p className="text-ink-dim mt-1 text-[10.5px] leading-relaxed">
            {t.elevation.note}
          </p>
        </div>
      )}

      {/* Before the prose, because it is the comparison the reader came for
          and the paragraph below is elaboration on one row of it. */}
      {at && <ScenarioCompare at={at} active={zone.scenario} />}

      <p className="text-ink-dim mt-3.5 text-[12.5px] leading-relaxed">
        {band.human}
      </p>

      <div className="bg-raised mt-4 rounded-xl p-3.5">
        <p className="text-ink text-[12.5px] leading-relaxed">
          <span className="text-ink font-semibold">What to do: </span>
          {band.action}
        </p>
        {/* Right under the advice, not at the foot of the panel: this is the
            one block where a reader acts on the words, so it is the one block
            where knowing they are unreviewed words actually matters. */}
        <DraftNotice compact />
      </div>

      {/* The next question after "how deep" is always "which way".
          A straight-line distance is a poor answer to it, but it is a far
          better one than the silence that was here before — and the wording
          has to carry what it leaves out. */}
      {safeGround && (
        <div className="bg-raised mt-2 rounded-xl p-3.5">
          <div className="flex items-baseline gap-2">
            <p className="text-ink flex-1 text-[12.5px] leading-relaxed">
              <span className="font-semibold">Out of the water: </span>
              about {formatDistance(safeGround.meters)} {safeGround.direction}.
            </p>
            {onShowSafeGround && (
              <button
                type="button"
                onClick={onShowSafeGround}
                className="bg-lifted text-ink hover:text-tide rounded-pill flex shrink-0 items-center gap-1 px-2 py-0.5 text-[10.5px] font-medium transition"
              >
                <Navigation className="size-3" aria-hidden="true" />
                Show
              </button>
            )}
          </div>
          <p className="text-ink-dim mt-1.5 text-[10.5px] leading-relaxed">
            Straight line to the nearest ground this scenario does not flood.
            Higher ground may be further.
          </p>
        </div>
      )}

      {evacuation && (
        <div className="bg-raised mt-2 rounded-xl p-3.5">
          <p className="text-ink-dim text-[12px] font-semibold">
            Somewhere to go
          </p>
          <p className="text-ink mt-1.5 text-[13px] leading-snug font-semibold text-balance">
            {evacuation.site.name}
          </p>
          <p className="text-ink-dim mt-0.5 text-[11px]" data-numeric>
            {evacuation.site.kind} · {formatDistance(evacuation.meters)}{" "}
            {evacuation.direction}
          </p>

          <div className="mt-2.5 flex flex-wrap gap-2">
            {onShowEvacuation && (
              <button
                type="button"
                onClick={onShowEvacuation}
                className="bg-lifted text-ink hover:text-tide rounded-pill flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold transition"
              >
                <MapPin className="size-3.5" aria-hidden="true" />
                Show on map
              </button>
            )}
            <a
              href={directionsUrl(evacuation.site.center, at)}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-tide text-abyss rounded-pill flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold transition hover:opacity-90"
            >
              <Navigation className="size-3.5" aria-hidden="true" />
              Directions
            </a>
          </div>

          <p className="text-ink-dim mt-2.5 text-[10.5px] leading-relaxed">
            A public building on ground this scenario does not flood — not a
            designated evacuation centre. Directions open Google Maps
            {at ? " walking from the spot you tapped" : ""}, which does not
            know which roads are flooded.
          </p>
          {/* The sentence above admits what this app cannot know. This is the
              link to the people who do — without it, the admission is a dead
              end at the exact moment somebody needs the next step. */}
          <Link
            to="/emergency"
            className="bg-sos text-sos-ink mt-3 flex items-center gap-2 rounded-xl px-3 py-2 transition hover:brightness-110"
          >
            <Phone
              className="size-3.5 shrink-0"
              aria-hidden="true"
            />
            <span className="text-[11px] font-semibold">
              Hotlines &amp; official centres
            </span>
            <span
              data-numeric
              className="ml-auto text-[12px] font-bold"
            >
              911
            </span>
          </Link>
        </div>
      )}
    </section>
  );
}
