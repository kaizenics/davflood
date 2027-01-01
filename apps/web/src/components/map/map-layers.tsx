import {
  Box,
  Building2,
  CloudRain,
  Eye,
  EyeOff,
  Layers,
  Mountain,
  Newspaper,
  Satellite,
} from "lucide-react";

import { fill } from "@davflood/hazard/strings";

import { useStrings } from "@/lib/locale";

type Props = {
  /** "map" follows the theme; "satellite" overrides it */
  basemap: "map" | "satellite";
  onBasemapChange: (b: "map" | "satellite") => void;
  showHazard: boolean;
  onShowHazardChange: (v: boolean) => void;
  showBuildings: boolean;
  onShowBuildingsChange: (v: boolean) => void;
  extrude: boolean;
  onExtrudeChange: (v: boolean) => void;
  showRain: boolean;
  onShowRainChange: (v: boolean) => void;
  showLandslide: boolean;
  onShowLandslideChange: (v: boolean) => void;
  /** true while the 3 MB overlay is being fetched for the first time */
  landslideLoading?: boolean;
  showNews: boolean;
  onShowNewsChange: (v: boolean) => void;
  /** how many places recent reporting actually named */
  newsCount: number;
};

/** "Map" resolves to the active theme, so the basemap follows light/dark. */
const BASEMAPS = [
  { id: "map", icon: Layers },
  { id: "satellite", icon: Satellite },
] as const;

export function MapLayers({
  basemap,
  onBasemapChange,
  showHazard,
  onShowHazardChange,
  showBuildings,
  onShowBuildingsChange,
  extrude,
  onExtrudeChange,
  showRain,
  onShowRainChange,
  showLandslide,
  onShowLandslideChange,
  landslideLoading = false,
  showNews,
  onShowNewsChange,
  newsCount,
}: Props) {
  const { mapView: t, ui } = useStrings();
  return (
    // one owner for the rhythm — the rows used to carry their own top margins,
    // which doubled up as soon as they were nested in a spaced container
    <div className="space-y-2.5">
      <div
        role="radiogroup"
        aria-label={t.basemap}
        className="bg-raised/70 flex w-full gap-0.5 rounded-lg p-0.5"
      >
        {BASEMAPS.map(({ id, icon: Icon }) => {
          const active = id === basemap;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onBasemapChange(id)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-[6px] py-1.5 text-[12.5px] font-semibold transition ${
                active
                  ? "bg-tide text-abyss shadow-sm"
                  : "text-ink-dim hover:text-ink"
              }`}
            >
              <Icon className="size-3.5" aria-hidden="true" />
              {id === "satellite" ? t.satellite : ui.navMap}
            </button>
          );
        })}
      </div>

      {/* Hiding the hazard overlay is how you check the map against what you
          actually know is there — which is the honest way to use a model. */}
      <SwitchRow
        checked={showHazard}
        onChange={onShowHazardChange}
        label={t.floodOverlay}
        icon={
          showHazard ? (
            <Eye className="text-tide size-4 shrink-0" aria-hidden="true" />
          ) : (
            <EyeOff className="text-ink-dim size-4 shrink-0" aria-hidden="true" />
          )
        }
      />

      <div>
        <SwitchRow
          checked={showBuildings}
          onChange={onShowBuildingsChange}
          label={t.buildings}
          icon={
            <Building2
              className={`size-4 shrink-0 ${showBuildings ? "text-tide" : "text-ink-dim"}`}
              aria-hidden="true"
            />
          }
        />
        {showBuildings && (
          <p className="text-ink-dim mt-1 pr-10 pl-[26px] text-[11px] leading-snug">
            {t.buildingsNote}
          </p>
        )}
      </div>

      {/* The second hazard.
          Its own row rather than a mode of the flood overlay, because the two
          are different questions about different ground and are worth reading
          together: the valley floods and the slope above it fails, in the same
          storm. Off by default — it is 0.63 MB fetched on first use, and most
          of the city's population lives on the plain. */}
      <SwitchRow
        checked={showLandslide}
        onChange={onShowLandslideChange}
        label={
          landslideLoading
            ? t.landslideLoading : t.landslide
        }
        icon={
          <Mountain
            className={`size-4 shrink-0 ${showLandslide ? "text-slide-med" : "text-ink-dim"}`}
            aria-hidden="true"
          />
        }
      />

      {/* Extruded zones stand up by their expected depth — tilt the map to
          read them. Only meaningful while the overlay is showing. */}
      {/* Weather, not hazard — and labelled so nobody reads the blue squares
          as water on the ground. */}
      <SwitchRow
        checked={showRain}
        onChange={onShowRainChange}
        label={t.rainNow}
        icon={
          <CloudRain
            className={`size-4 shrink-0 ${showRain ? "text-tide" : "text-ink-dim"}`}
            aria-hidden="true"
          />
        }
      />

      {/* Reports, not readings — the label says "reported" so the pins can
          never be mistaken for something the app measured. */}
      <SwitchRow
        checked={showNews}
        onChange={onShowNewsChange}
        disabled={newsCount === 0}
        label={
          newsCount === 0
            ? t.noReported : fill(t.reported, { n: newsCount })
        }
        icon={
          <Newspaper
            className={`size-4 shrink-0 ${showNews && newsCount ? "text-tide" : "text-ink-dim"}`}
            aria-hidden="true"
          />
        }
      />

      <SwitchRow
        checked={extrude}
        onChange={onExtrudeChange}
        disabled={!showHazard}
        label={t.depth3d}
        icon={
          <Box
            className={`size-4 shrink-0 ${extrude && showHazard ? "text-tide" : "text-ink-dim"}`}
            aria-hidden="true"
          />
        }
      />
    </div>
  );
}

function SwitchRow({
  checked,
  onChange,
  label,
  icon,
  disabled = false,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  icon: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="group flex w-full items-center gap-2.5 text-left disabled:opacity-40"
    >
      {icon}
      <span className="text-ink flex-1 text-[12.5px] font-medium">{label}</span>
      <span
        className={`relative h-[18px] w-8 shrink-0 rounded-full transition ${
          checked ? "bg-tide" : "bg-lifted"
        }`}
      >
        <span
          className={`bg-abyss absolute top-[3px] size-3 rounded-full transition-all ${
            checked ? "left-[17px]" : "left-[3px]"
          }`}
        />
      </span>
    </button>
  );
}
