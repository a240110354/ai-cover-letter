// / — the home page. The live generator is the first screen: h1, the tool,
// the short answer. Below it: the six-point answer, a worked example run by
// the same engine (with its exact inputs and its sentence map), how it works,
// the honest limits, the FAQ, and the close back to the tool. Every word
// comes from content/home.json; sections render in the approved order.

import { HeroTool, Section, Points, Closing, Faq } from "@/components/Layout";
import { SkipLink, SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { generateLetter } from "@/lib/generator";
import { uiStringsFor } from "@/lib/ui-strings";
import type { NativeRouteProps } from "./registry";
import { CoverLetterTool } from "./CoverLetterTool";
import { SentenceMap } from "./SentenceMap";
import { TryExampleButton } from "./ExampleButton";
import { renderInline } from "./inline";

// The worked example's exact inputs — the run the ledger displays, and the
// run "Load this example" puts into the generator. The letter shown is the
// real engine's output for exactly these inputs, computed at build time.
const WORKED_RESUME =
  "Maria Torres\nPayroll specialist, 6 years at Cedar Grove Manufacturing\nRan payroll for 300 employees every two weeks\nTrained 6 new hires on the new payroll system\nCut invoice processing time from 9 days to 3";
const WORKED_JOB =
  "Harbor Insurance is hiring a Claims Processing Associate. You will review claims, verify policy details and keep files audit-ready. Comfort with structured record-keeping is required.";

export function HomePage({ route, content, config }: NativeRouteProps) {
  const strings = uiStringsFor("en");
  const sections = content.sections ?? [];
  const section = (id: string) => sections.find((s) => s.id === id);
  const answer = section("answer");
  const tool = section("tool");
  const worked = section("worked-example");
  const how = section("how-it-works");
  const limits = section("limitations");
  const close = section("closing");
  // The raw inputs, generated text and sentence map come from the live
  // engine. Follow them with the authored review and troubleshooting notes.
  const review = worked?.steps?.filter(step =>
    step.title === "Checking the mapping" || step.title === "Troubleshooting a run"
  );
  const workedRun = generateLetter(WORKED_RESUME, WORKED_JOB);
  const primaryCta = content.ctas?.[0];
  const faq = content.faq ?? [];

  return (
    <>
      <SkipLink />
      <SiteHeader config={config} currentPath={route.path} />
      <main id="main">
        <HeroTool
          id="tool"
          title={content.h1}
          intro={
            <>
              {content.heroText ? <p>{renderInline(content.heroText)}</p> : null}
              {tool?.body ? <p className="cl-tool-note">{renderInline(tool.body)}</p> : null}
              {content.ctas?.length ? (
                <div className="cl-cta-row">
                  {content.ctas.map((cta) => (
                    <a key={cta.href} className={cta.primary ? "ss-primary" : "ss-secondary"} href={cta.href}>
                      {cta.label}
                    </a>
                  ))}
                </div>
              ) : null}
            </>
          }
        >
          <CoverLetterTool strings={strings} />
        </HeroTool>

        {answer ? (
          <Section id={answer.id} title={answer.title} lead={answer.body ? renderInline(answer.body) : undefined}>
            <Points items={answer.items ?? []} />
          </Section>
        ) : null}

        {worked ? (
          <Section id={worked.id} title={worked.title} lead={worked.body ? renderInline(worked.body) : undefined} band>
            <div className="cl-ledger" data-shipsite-sample="">
              <div className="cl-ledger-head">
                <h3 className="cl-ledger-title">{strings.sampleChip}: Maria Torres — payroll to claims processing</h3>
              </div>
              <details>
                <summary>Show the exact inputs this run used</summary>
                <pre className="cl-raw">
                  {"Resume points\n"}
                  {WORKED_RESUME}
                  {"\n\nJob description\n"}
                  {WORKED_JOB}
                </pre>
              </details>
              <div className="cl-doc" role="region" aria-label="The letter the generator wrote for these inputs">
                {workedRun.letter}
              </div>
              <SentenceMap sentences={workedRun.sentences} strings={strings} />
              <TryExampleButton resume={WORKED_RESUME} job={WORKED_JOB} label={strings.exampleTry} />
            </div>
            <Points items={review ?? []} />
          </Section>
        ) : null}

        {how ? (
          <Section id={how.id} title={how.title} lead={how.body ? renderInline(how.body) : undefined}>
            <Points items={how.steps ?? how.items ?? []} ordered />
          </Section>
        ) : null}

        {limits ? (
          <Section id={limits.id} title={limits.title} lead={limits.body ? renderInline(limits.body) : undefined}>
            <Points items={limits.items ?? []} />
          </Section>
        ) : null}

        {faq.length ? (
          <Section id="faq" title={(content as { faqTitle?: string }).faqTitle ?? "Frequently asked questions"}>
            <Faq items={faq} />
          </Section>
        ) : null}

        {close ? (
          <Closing
            id={close.id}
            title={close.title}
            line={close.body ? renderInline(close.body) : undefined}
            action={
              <a className="ss-primary" href="#tool">
                {primaryCta?.label ?? "Write my cover letter"}
              </a>
            }
          />
        ) : null}
      </main>
      <SiteFooter config={config} />
    </>
  );
}
