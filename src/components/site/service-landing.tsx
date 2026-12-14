import Link from "next/link";
import type { ReactNode } from "react";
import { JsonLd } from "@/components/site/json-ld";
import { CheckItem, CtaBand, CtaButton, Eyebrow, Faq } from "@/components/site/site-chrome";
import { breadcrumbJsonLd, faqJsonLd, serviceJsonLd } from "@/lib/seo";

export type LandingSection = {
  heading: string;
  /** Paragraphs of body text. */
  body?: ReactNode[];
  /** Optional bullet list under the paragraphs. */
  points?: ReactNode[];
};

/**
 * One focused service page (e.g. PAT testing), built to rank for that search:
 * a keyword-led heading, plain-English explanation, FAQs, links to related pages
 * and the matching structured data.
 */
export function ServiceLanding({
  path,
  eyebrow,
  heading,
  intro,
  highlights,
  quoteService,
  sections,
  faqs,
  related,
  cta,
  extra,
  schema,
}: {
  path: string;
  eyebrow: string;
  heading: string;
  intro: ReactNode;
  highlights: ReactNode[];
  quoteService: string;
  sections: LandingSection[];
  faqs: { q: string; a: string }[];
  related: { href: string; label: string }[];
  cta: { title: string; text: string };
  /** Extra sections shown after the main content and before the FAQs, e.g. an offer. */
  extra?: ReactNode;
  schema: { name: string; serviceType: string; description: string; areaServed?: string };
}) {
  return (
    <>
      <JsonLd
        data={[
          serviceJsonLd({ ...schema, path }),
          faqJsonLd(faqs),
          breadcrumbJsonLd([{ name: schema.name, path }]),
        ]}
      />
      <section className="bg-slate-50 px-4 py-20 sm:px-6 md:py-24">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <Eyebrow>{eyebrow}</Eyebrow>
            <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight text-navy sm:text-5xl">
              {heading}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">{intro}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <CtaButton href={`/quote?service=${quoteService}`}>Get a fixed price</CtaButton>
              <CtaButton href="#faqs" variant="ghost">
                Common questions
              </CtaButton>
            </div>
          </div>
          <div className="rounded-3xl bg-navy p-8 text-white">
            <p className="text-sm font-medium text-[#f5b335]">What you get</p>
            <ul className="mt-5 space-y-4 text-[15px] text-slate-200">
              {highlights.map((h, i) => (
                <CheckItem key={i} light>
                  {h}
                </CheckItem>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="px-4 py-20 sm:px-6 md:py-24">
        <div className="mx-auto max-w-3xl space-y-14">
          {sections.map((s) => (
            <div key={s.heading}>
              <h2 className="text-2xl font-semibold tracking-tight text-navy sm:text-3xl">{s.heading}</h2>
              {s.body?.map((p, i) => (
                <p key={i} className="mt-4 leading-relaxed text-slate-600">
                  {p}
                </p>
              ))}
              {s.points && (
                <ul className="mt-5 space-y-3 text-[15px] text-slate-700">
                  {s.points.map((p, i) => (
                    <CheckItem key={i}>{p}</CheckItem>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>

      {extra}

      <section id="faqs" className="scroll-mt-20 bg-slate-50 px-4 py-20 sm:px-6 md:py-24">
        <div className="mx-auto max-w-3xl">
          <Eyebrow>Questions</Eyebrow>
          <h2 className="mt-3 mb-10 text-3xl font-semibold tracking-tight text-navy">{schema.name} FAQs</h2>
          <Faq items={faqs} />
          <p className="mt-8 text-sm text-slate-600">
            Related:{" "}
            {related.map((r, i) => (
              <span key={r.href}>
                {i > 0 && " · "}
                <Link href={r.href} className="font-medium text-navy underline">
                  {r.label}
                </Link>
              </span>
            ))}
          </p>
        </div>
      </section>

      <div className="pt-20">
        <CtaBand title={cta.title} text={cta.text} />
      </div>
    </>
  );
}
