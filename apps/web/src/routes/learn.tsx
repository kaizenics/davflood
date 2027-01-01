import { faqJsonLd } from "@davflood/hazard/faq";
import { chanceOver, scenarios } from "@davflood/hazard/scenarios";
import { landslideTiers } from "@davflood/hazard/landslide";
import { hazardTiers } from "@davflood/hazard/tiers";
import { seo } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { PAGE_STRINGS } from "@davflood/hazard/page-strings";
import { fill } from "@davflood/hazard/strings";
import { TriangleAlert } from "lucide-react";

import { DraftNotice } from "@/components/locale-controls";
import {
  hazardBg,
  hazardText,
  landslideBg,
  landslideText,
} from "@/lib/hazard-classes";
import { useLocale } from "@/lib/locale";

export const Route = createFileRoute("/learn")({
  head: () => ({
    ...seo({
      title: "What the flood hazard colours mean",
      description:
        "Low, medium and high flood hazard explained in metres, in furniture and in decisions — and what a 5, 25 or 100-year storm actually means.",
      path: "/learn",
    }),
    /* The FAQ below is on the page, so the markup describing it is a
       description rather than a claim — see packages/hazard/src/faq.ts. */
    scripts: [{ type: "application/ld+json", children: faqJsonLd() }],
  }),
  component: LearnScreen,
});

const HORIZONS = [1, 10, 30, 50];

/**
 * What each colour on the map costs you.
 *
 * A panel beside the map it explains, which is the point: the swatch here and
 * the same colour out there are one glance apart. See routes/about.tsx for why
 * nothing in here sets a width or a `sm:` breakpoint.
 */
function LearnScreen() {
  /* The bands are the page. Their wording is the thing worth translating
     first, and the thing worth warning about when the translation is a
     draft — see components/locale-controls.tsx. */
  const { locale, strings: t } = useLocale();
  const { learn: p, faq } = PAGE_STRINGS[locale];
  const depths = { low: p.depthLow, medium: p.depthMedium, high: p.depthHigh };
  const slides = {
    low: { name: p.slideNameLow, human: p.slideLow },
    medium: { name: p.slideNameMedium, human: p.slideMedium },
    high: { name: p.slideNameHigh, human: p.slideHigh },
  };
  const blurbs = { 5: p.blurb5, 25: p.blurb25, 100: p.blurb100 };

  return (
    <article className="px-5 py-7">
      <header>
        <p className="text-tide text-[13px] font-semibold">
          {p.kicker}
        </p>
        <h1 className="text-ink mt-2.5 text-[1.7rem] leading-[1.15] font-semibold tracking-tight">
          {p.title}
        </h1>
        <p className="text-ink-dim mt-3.5 text-[14.5px] leading-relaxed">
          {p.intro}
        </p>
        <DraftNotice />
      </header>

      {/* hazard tiers — a colour rule per tier, not a tinted card per tier */}
      <div className="mt-8 flex flex-col gap-2">
        {hazardTiers.map((tier) => (
          <section
            key={tier.id}
            className="bg-deep rounded-2xl p-4"
          >
            <div className="flex items-baseline gap-2.5">
              <span
                className={`size-3 translate-y-px shrink-0 rounded-[3px] ${hazardBg[tier.id]}`}
                aria-hidden="true"
              />
              <h2
                className={`text-[1.05rem] font-semibold tracking-tight ${hazardText[tier.id]}`}
              >
                {t.legend[tier.id]}
              </h2>
              <span className="text-ink-dim text-[12.5px]" data-numeric>
                {depths[tier.id]}
              </span>
            </div>

            <p className="text-ink mt-2 text-[14px] font-medium">
              {t.tiers[tier.id].name}
            </p>
            <p className="text-ink-dim mt-2.5 text-[13.5px] leading-relaxed">
              {t.tiers[tier.id].human}
            </p>

            <p
              className="bg-raised mt-3.5 rounded-xl p-3.5 text-[13.5px] leading-relaxed"
            >
              <span className="text-ink font-semibold">{t.zone.whatToDo}</span>{" "}
              <span className="text-ink-dim">{t.tiers[tier.id].action}</span>
            </p>
          </section>
        ))}
      </div>

      {/* ---- landslide ----
          A second hazard with a second set of colours, so the page that
          exists to explain what the colours mean has to cover it. Kept
          visually distinct from the flood block above rather than
          interleaved: the whole point of the purple ramp is that the two
          scales are not comparable, and a reader must not come away thinking
          "medium" means the same thing in both. */}
      <section className="mt-12">
        <h2 className="text-ink text-[1.15rem] leading-tight font-semibold tracking-tight text-balance">
          {p.slopes}
        </h2>
        <p className="text-ink-dim mt-3 text-[13.5px] leading-relaxed">
          {p.slopes1}
        </p>
        <p className="text-ink-dim mt-3 text-[13.5px] leading-relaxed">
          {p.slopes2}
        </p>

        <div className="mt-6 flex flex-col gap-2">
          {landslideTiers.map((tier) => (
            <section
              key={tier.id}
              className="bg-deep rounded-2xl p-4"
            >
              <div className="flex items-baseline gap-2.5">
                <span
                  className={`size-3 translate-y-px shrink-0 rounded-[3px] ${landslideBg[tier.id]}`}
                  aria-hidden="true"
                />
                <h3
                  className={`text-[1.05rem] font-semibold tracking-tight ${landslideText[tier.id]}`}
                >
                  {t.legend[tier.id]}
                </h3>
              </div>

              <p className="text-ink mt-2 text-[14px] font-medium">
                {slides[tier.id].name}
              </p>
              <p className="text-ink-dim mt-2.5 text-[13.5px] leading-relaxed">
                {slides[tier.id].human}
              </p>

              {/* NOAH's published ruling, quoted rather than paraphrased —
                  see packages/hazard/src/landslide.ts */}
              <p className="bg-raised mt-3.5 rounded-xl p-3.5 text-[13.5px] leading-relaxed">
                <span className="text-ink font-semibold">
                  {p.noahSays}{" "}
                </span>
                <span className="text-ink-dim">{t.landslideRule[tier.id]}</span>
              </p>
            </section>
          ))}
        </div>

        <p className="text-ink-dim mt-5 text-[12px] leading-relaxed">
          {t.legend.landslideCaveat}
        </p>
      </section>

      {/* ---- return periods ---- */}
      <section className="mt-12">
        <h2 className="text-ink text-[1.15rem] leading-tight font-semibold tracking-tight text-balance">
          {p.century}
        </h2>
        <p className="text-ink-dim mt-3 text-[13.5px] leading-relaxed">
          {p.centuryBody}
        </p>

        <div className="mt-5 flex flex-col gap-3">
          {HORIZONS.map((years) => {
            const pct = chanceOver(100, years) * 100;
            return (
              <div key={years} className="flex items-center gap-3">
                <span
                  className="text-ink-dim w-[4.25rem] shrink-0 text-[12.5px]"
                  data-numeric
                >
                  {fill(years === 1 ? p.year : p.years, { n: years })}
                </span>
                <span className="bg-raised h-1.5 flex-1 overflow-hidden rounded-full">
                  <span
                    className="bg-tide block h-full rounded-full"
                    style={{ width: `${Math.max(1.5, pct)}%` }}
                  />
                </span>
                <span
                  className="text-ink w-9 shrink-0 text-right text-[12.5px] font-semibold"
                  data-numeric
                >
                  {pct.toFixed(0)}%
                </span>
              </div>
            );
          })}
        </div>
        <p className="text-ink-dim mt-3 text-[10.5px]">
          {p.atLeastOne}
        </p>

        <dl className="mt-6 flex flex-col gap-2">
          {scenarios.map((s) => (
            <div
              key={s.years}
              className="bg-deep grid gap-1 rounded-2xl p-4"
            >
              <dt className="text-tide text-[12.5px] font-semibold tracking-wide">
                {fill(t.zone.nYear, { n: s.years })}
                <span className="text-ink-dim ml-2 font-normal">
                  {fill(t.ui.perYear, { p: s.annualChance })}
                </span>
              </dt>
              <dd className="text-ink-dim text-[13.5px] leading-relaxed">
                {blurbs[s.years]}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ---- disclaimer ---- */}
      {/* Plain questions, answered in one paragraph each and phrased the way
          people ask them out loud. Useful to a reader scanning the page, and
          quotable by an assistant that was asked the same thing — one set of
          answers serving both, because writing a second set for machines is
          how a site earns a spam penalty. */}
      <section className="mt-12">
        <h2 className="text-ink text-[1.15rem] leading-tight font-semibold tracking-tight">
          {p.questions}
        </h2>
        <dl className="mt-4 flex flex-col gap-2">
          {faq.map((item) => (
            <div
              key={item.question}
              className="bg-deep rounded-2xl p-4"
            >
              <dt className="text-ink text-[14px] leading-snug font-semibold text-balance">
                {item.question}
              </dt>
              <dd className="text-ink-dim mt-2 text-[13.5px] leading-relaxed">
                {item.answer}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <aside className="bg-haz-med/15 mt-10 rounded-2xl p-4">
        <p className="flex items-start gap-2">
          <TriangleAlert
            className="text-haz-med mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <span className="text-ink text-[14px] leading-snug font-semibold">
            {t.disclaimer.short}
          </span>
        </p>
        <p className="text-ink-dim mt-2 text-[13px] leading-relaxed">
          {t.disclaimer.long}
        </p>
      </aside>
    </article>
  );
}
