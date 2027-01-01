import {
  BARANGAYS_MAPPED,
  BARANGAYS_OFFICIAL,
  BARANGAYS_SURVEYED,
  barangays,
  searchBarangays,
} from "@davflood/hazard/barangays";
import { profileFor, slugify } from "@davflood/hazard/barangay";
import { barangayBySlug } from "@davflood/hazard/barangay";
import { seo } from "@/lib/seo";
import { Link, createFileRoute } from "@tanstack/react-router";
import { hazardById } from "@davflood/hazard/tiers";
import { Building2, ChevronRight, Leaf, Search, X } from "lucide-react";
import { PAGE_STRINGS } from "@davflood/hazard/page-strings";
import { fill } from "@davflood/hazard/strings";
import { useMemo, useState } from "react";

import { DraftNotice } from "@/components/locale-controls";
import { useLocale } from "@/lib/locale";

/**
 * The worst the model does to this barangay, in three words.
 *
 * Shown on every row because a list of 183 names is a list of 183 identical
 * rows otherwise — and the whole reason someone opens this page is to find
 * out which of them is the one they should worry about.
 */
function worstLabel(name: string, t: { dry: string; worst: string }): string {
  const b = barangayBySlug(slugify(name));
  if (!b) return "";
  const profile = profileFor(b);
  if (profile.dryInEveryScenario) return t.dry;
  const worst = profile.scenarios[profile.scenarios.length - 1];
  if (!worst?.worst) return "";
  return fill(t.worst, { depth: hazardById[worst.worst].depthShort });
}

export const Route = createFileRoute("/barangays")({
  head: () => seo({
    title: "Flood risk by barangay",
    description:
      "Search every barangay in Davao City and see the modelled flood depth for each one — Talomo, Matina, Buhangin, Bunawan, Toril and the rest.",
    path: "/barangays",
  }),
  component: BarangaysScreen,
});

/**
 * The other way into the map: pick a name instead of hunting a city 53 km
 * across for it.
 *
 * The search box sticks to the top of the panel rather than scrolling away
 * with the first few results — with 182 names below it, a search field you
 * have to scroll back up to reach is a search field you stop using. See
 * routes/about.tsx for why nothing here sets a width or a `sm:` breakpoint.
 */
function BarangaysScreen() {
  const { locale } = useLocale();
  const t = PAGE_STRINGS[locale].list;
  const [query, setQuery] = useState("");
  const results = useMemo(() => searchBarangays(query), [query]);

  return (
    <div className="pb-8">
      <header className="bg-abyss/95 sticky top-0 z-10 px-5 pt-6 pb-4 backdrop-blur-xl">
        <h1 className="text-ink text-[1.7rem] leading-[1.15] font-semibold tracking-tight">
          {t.title}
        </h1>
        <p className="text-ink-dim mt-2 text-[13.5px] leading-relaxed">
          {fill(t.intro, { n: barangays.length })}
        </p>
        <DraftNotice compact />

        <div className="bg-deep focus-within:outline-tide rounded-pill mt-3.5 flex items-center gap-2.5 px-4 focus-within:outline-2">
          <Search className="text-ink-dim size-4 shrink-0" aria-hidden="true" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.placeholder}
            aria-label={t.search}
            autoCorrect="off"
            className="text-ink placeholder:text-ink-dim min-w-0 flex-1 bg-transparent py-2.5 text-[13.5px] outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={t.clear}
              className="text-ink-dim hover:text-ink"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      </header>

      <div className="px-5">
        {results.length === 0 ? (
          <p className="text-ink-dim py-16 text-center text-[13.5px]">
            {fill(t.none, { q: query })}
          </p>
        ) : (
          <ul className="space-y-1.5">
            {results.map((b) => (
              <li key={b.name}>
                {/* A link, not a button. It was a navigate() call, which
                    meant the row could not be opened in a new tab, could not
                    be copied, and — the reason this mattered — was invisible
                    to the prerender crawler, so 183 pages existed and nothing
                    on the site pointed at them. */}
                {/* Straight to the map.
                    Picking your barangay out of a list of 183 is not the goal
                    — seeing whether it floods is, and the map is where that
                    answer lives. The detail page is still one tap away, from
                    the map itself once the barangay is framed. */}
                <Link
                  to="/"
                  search={{ lng: b.center[0], lat: b.center[1], b: b.name }}
                  className="bg-deep hover:bg-raised group flex items-center gap-3 rounded-xl px-3 py-3 text-left transition"
                >
                  <span className="bg-raised group-hover:bg-lifted flex size-8 shrink-0 items-center justify-center rounded-[10px] transition">
                    {b.poblacion ? (
                      <Building2 className="text-tide size-4" aria-hidden="true" />
                    ) : (
                      <Leaf className="text-tide size-4" aria-hidden="true" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="text-ink block text-[14px] font-semibold">
                      {b.name}
                    </span>
                    <span className="text-ink-dim block text-[10.5px]">
                      {b.poblacion ? "Poblacion · " : ""}
                      {worstLabel(b.name, t)}
                    </span>
                  </span>
                  <ChevronRight
                    className="text-ink-dim size-4 shrink-0"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        )}

        <p className="text-ink-dim mt-4 text-[10px] leading-relaxed">
          {fill(t.note, {
            surveyed: BARANGAYS_SURVEYED,
            mapped: BARANGAYS_MAPPED,
            official: BARANGAYS_OFFICIAL,
          })}
        </p>
      </div>
    </div>
  );
}
