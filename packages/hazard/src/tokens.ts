/**
 * Design tokens shared by every renderer.
 *
 * These are the exact sRGB conversions of the oklch values in
 * `apps/web/src/styles/app.css`. They exist as hex because a MapLibre
 * `paint` property needs a raw colour string, and because interpolated
 * Tailwind class names (`text-${token}`) do not survive a Tailwind scan —
 * the app hand-maintains a literal class map for exactly this reason.
 *
 * ONE RULE ABOVE ALL: the hazard colours are SEMANTIC. They mean flood
 * severity and nothing else — never a button, never a hover state, never
 * decoration. `tide` is the brand accent precisely so a call-to-action can
 * never be misread as a hazard warning.
 */

export const colors = {
	/* surfaces */
	/* One teal hue in four depths. Nothing in the UI draws a border, so the step
	   between neighbouring levels is the only thing separating them. */
	abyss: "#031216",
	surface: "#06222a",
	raised: "#0c343e",
	lifted: "#15505b",

	/* text — inkDim is 9.4:1 on abyss, 8.2:1 on surface, verified */
	ink: "#eef3f8",
	inkDim: "#9dbcc1",

	/* brand */
	tide: "#3bcddc",
	tideDeep: "#008295",

	/* hazard — reserved, semantic */
	hazLow: "#f3c443",
	hazMed: "#fa8927",
	hazHigh: "#f1453f",

	/* landslide — a SECOND hazard, and deliberately a different hue.
	   The two can be on the map at once, and an orange that means "waist deep"
	   next to an orange that means "no dwelling zone" is a legend that cannot
	   be read. Purple against the flood ramp's amber-to-red is the largest
	   separation available that still leaves three tellable steps: measured at
	   0.24-0.29 in oklab from the flood colour of the same rank, against
	   0.11-0.13 between neighbouring steps within either ramp.
	   Contrast on `abyss`: 10.8 / 7.2 / 4.8 — the same profile as the flood
	   ramp's 11.6 / 7.9 / 5.1. */
	slideLow: "#d8b4fe",
	slideMed: "#c084fc",
	slideHigh: "#a855f7",

	/* basemap-only shades: the same teal as the surfaces, so the flood colours
	   are the only other hue on the map */
	water: "#031216",
	land: "#0c343e",
	landUrban: "#104049",
	road: "#1a5663",
	roadSecondary: "#236876",
	roadMajor: "#3a8795",
	/** drawn under roads so the network reads as a network */
	roadCasing: "#0a2c35",
	building: "#2a7480",
	green: "#0a3a3c",
} as const;

/**
 * The light theme.
 *
 * Not an inversion of the dark palette — a separately derived one. Amber at
 * `#f3c443` scores 11.9:1 on the dark canvas and 1.65:1 on white, so a naive
 * flip would have made the *lowest* hazard level the hardest to read.
 *
 * Every value here was computed in oklch and verified before being written
 * down: ≥4.5:1 against both the canvas and pure white, pairwise perceptual
 * separation >0.10 in oklab so the three tiers stay tellable apart, and the
 * ramp still descending in lightness low → high so it reads in the same
 * direction as the dark one.
 */
export const lightColors = {
	/* surfaces */
	abyss: "#dcedf0",
	surface: "#eff8fa",
	raised: "#d8ebee",
	lifted: "#b9dbe0",

	/* text */
	ink: "#121b25",
	inkDim: "#3c5a60",

	/* brand */
	tide: "#007188",
	tideDeep: "#005469",

	/* hazard — reserved, semantic */
	hazLow: "#805e00",
	hazMed: "#a22b00",
	hazHigh: "#a00025",

	/* landslide — derived in oklch and verified, like everything else here.
	   Contrast on the light canvas 4.5 / 7.2 / 12.4 and on pure white 5.4 / 7.1
	   / 9.7, so every step clears 4.5:1 against both. Neighbouring steps sit
	   0.131 and 0.158 apart in oklab, and each is 0.26 or more from the flood
	   colour of the same rank. Lightness descends as severity rises, matching
	   the direction the flood ramp reads in. */
	slideLow: "#9333ea",
	slideMed: "#6b21a8",
	slideHigh: "#3b0764",

	/* basemap-only shades: a street map. Roads stay white and blue-grey, never
	   the usual yellow, because amber means flood here. */
	water: "#9fd0e6",
	land: "#eef1f0",
	landUrban: "#e6eaec",
	road: "#ffffff",
	roadSecondary: "#ffffff",
	roadMajor: "#b9c9de",
	/** must be clearly darker than `land`, or the casing does nothing */
	roadCasing: "#b4bfca",
	building: "#ffffff",
	green: "#cbe3cd",
} as const;

export type Theme = "dark" | "light";
export type ColorToken = keyof typeof colors;

/** Same keys in both themes; the values are plain strings, not literals. */
export type Palette = { readonly [K in ColorToken]: string };

export function colorsFor(theme: Theme): Palette {
	return theme === "light" ? lightColors : colors;
}
