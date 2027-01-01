// /contact/ — the page a visitor lands on when something went wrong or they
// want to reach the owner. The working form comes first; the guidance on what
// to write sits beside it, and what the owner cannot do is said plainly.

import { Section, Points } from "@/components/Layout";
import { SkipLink, SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import type { NativeRouteProps } from "./registry";
import { renderInline } from "./inline";
import { ContactForm } from "./ContactForm";

export function ContactPage({ route, content, config }: NativeRouteProps) {
  const strings = uiStringsFor("en");
  const sections = content.sections ?? [];
  const whatToWrite = sections.find((s) => s.id === "what-to-write");
  const notHandled = sections.find((s) => s.id === "not-handled");
  const submitLabel = content.ctas?.[0]?.label;

  return (
    <>
      <SkipLink />
      <SiteHeader config={config} currentPath={route.path} />
      <main id="main">
        <div className="ss-container cl-page-head">
          <h1>{content.h1 ?? content.title}</h1>
          {content.heroText ? <p className="cl-lede">{renderInline(content.heroText)}</p> : null}
        </div>

        <section id="contact-form" className="ss-section" aria-label={submitLabel ?? strings.contactSubmitLabel}>
          <div className="ss-container">
            <div className="cl-duo">
              <ContactForm strings={strings} submitLabel={submitLabel} />
              {whatToWrite ? (
                <div className="cl-duo-side">
                  <h2 id="what-to-write-title">{whatToWrite.title}</h2>
                  {whatToWrite.body ? <p>{renderInline(whatToWrite.body)}</p> : null}
                  <Points items={whatToWrite.items ?? []} />
                </div>
              ) : null}
            </div>
          </div>
        </section>

        {notHandled ? (
          <Section id={notHandled.id} title={notHandled.title} lead={notHandled.body ? renderInline(notHandled.body) : undefined} band />
        ) : null}
      </main>
      <SiteFooter config={config} />
    </>
  );
}
