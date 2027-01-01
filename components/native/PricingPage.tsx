// /pricing/ — the plans page. The free tier leads (it is the product most
// visitors want); the paid plans are described exactly as the pricing
// contract states them and are honestly not on sale yet, so every paid card
// says "Coming soon" and explains itself on press instead of starting a
// checkout. Then the dated comparison table and the FAQ.

import { Section, Points, Plans, PlanCard, Faq } from "@/components/Layout";
import { SkipLink, SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import type { NativeRouteProps } from "./registry";
import { renderInline } from "./inline";
import { DataTable } from "./DataTable";
import { SoonButton } from "./ExampleButton";

type SchemaFaq = { question: string; answer: string };

function faqFromSchema(schema: unknown): SchemaFaq[] {
  const graph = (schema as { "@graph"?: unknown } | undefined)?.["@graph"];
  if (!Array.isArray(graph)) return [];
  const faqPage = graph.find((node) => (node as { "@type"?: unknown })?.["@type"] === "FAQPage");
  const mainEntity = (faqPage as { mainEntity?: unknown } | undefined)?.mainEntity;
  if (!Array.isArray(mainEntity)) return [];
  return mainEntity
    .map((entry) => {
      const e = entry as { name?: unknown; acceptedAnswer?: { text?: unknown } };
      return {
        question: typeof e.name === "string" ? e.name : "",
        answer: typeof e.acceptedAnswer?.text === "string" ? e.acceptedAnswer.text : "",
      };
    })
    .filter((e) => e.question && e.answer);
}

export function PricingPage({ route, content, config }: NativeRouteProps) {
  const strings = uiStringsFor("en");
  const sections = content.sections ?? [];
  const plans = sections.find((s) => s.id === "plans");
  const comparison = sections.find((s) => s.id === "comparison");
  const planItems = plans?.items ?? [];
  const item = (index: number) => planItems[index];
  const terms = (index: number) => (item(index)?.body ? renderInline(item(index)!.body) : undefined);
  const soon = <SoonButton label={strings.comingSoon} note={strings.soonNote} />;
  const faq = faqFromSchema(content.schema);

  return (
    <>
      <SkipLink />
      <SiteHeader config={config} currentPath={route.path} />
      <main id="main">
        <div className="ss-container cl-page-head">
          <h1>{content.h1 ?? content.title}</h1>
          {content.heroText ? <p className="cl-lede">{renderInline(content.heroText)}</p> : null}
        </div>

        {plans ? (
          <Section id="plans" title={plans.title} lead={plans.body ? renderInline(plans.body) : undefined}>
            <Plans periods={{ month: strings.periodMonth, year: strings.periodYear, label: strings.periodLabel }}>
              <PlanCard
                name={item(0)?.title ?? "Free"}
                price="$0"
                period="forever"
                terms={terms(0)}
                action={
                  <a className="ss-primary" href="/">
                    {strings.freeAction}
                  </a>
                }
              />
              <PlanCard name={item(1)?.title ?? "Pro"} price="$9" period="per month" billing="month" featured terms={terms(1)} action={soon} />
              <PlanCard name={item(2)?.title ?? "Pro yearly"} price="$90" period="per year" billing="year" terms={terms(2)} action={soon} />
              <PlanCard name={item(3)?.title ?? "10 Cloud Letters"} price="$7" period="one-time" terms={terms(3)} action={soon} />
            </Plans>
            <p className="ss-note cl-soon-note">{strings.plansComingNote}</p>
          </Section>
        ) : null}

        {comparison ? (
          <Section id="comparison" title={comparison.title} lead={comparison.body ? renderInline(comparison.body) : undefined}>
            {comparison.table ? <DataTable table={comparison.table} tintColumn={1} /> : null}
            {comparison.items?.length ? <Points items={comparison.items} /> : null}
          </Section>
        ) : null}

        {faq.length ? (
          <Section id="faq" title={(content as { faqTitle?: string }).faqTitle ?? "Frequently asked questions"}>
            <Faq items={faq} />
          </Section>
        ) : null}
      </main>
      <SiteFooter config={config} />
    </>
  );
}
