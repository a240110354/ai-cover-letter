// The four policy pages — privacy, terms, cookies, refund — share one reading
// layout: the policy's own heading and intro, then its sections in the order
// the approved copy lists them, with any dated table rendered dated. Each
// route is a thin named export over the same component so the pages read as
// one document family while carrying their own content.

import { Section, Points } from "@/components/Layout";
import { SkipLink, SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import type { NativeRouteProps } from "./registry";
import { renderInline } from "./inline";
import { DataTable } from "./DataTable";
import type { PageSection } from "@/lib/content";

function sectionList(section: PageSection) {
  return section.items ?? section.steps ?? [];
}

export function PolicyPage({ route, content, config }: NativeRouteProps) {
  return (
    <>
      <SkipLink />
      <SiteHeader config={config} currentPath={route.path} />
      <main id="main">
        <div className="ss-container cl-page-head">
          <h1>{content.h1 ?? content.title}</h1>
          {content.heroText ? <p className="cl-lede">{renderInline(content.heroText)}</p> : null}
        </div>
        {(content.sections ?? []).map((section) => {
          const list = sectionList(section);
          return (
            <Section
              key={section.id}
              id={section.id}
              title={section.title}
              lead={section.body ? renderInline(section.body) : undefined}
            >
              {section.table ? <DataTable table={section.table} /> : null}
              {list.length ? <Points items={list} /> : null}
            </Section>
          );
        })}
      </main>
      <SiteFooter config={config} />
    </>
  );
}
