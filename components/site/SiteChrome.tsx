"use client";

// The site's shared chrome. Every page renders <SiteHeader/> and <SiteFooter/>
// from here, so the brand, the nav (with aria-current from the real path) and
// the footer groups come from lib/site-config.json. Surfaces keep their own
// look: the header sits on the paper ground, the footer on its own dark band
// with its own readable ink — brand, link and focus colours never leak across.

import { Footer, Header } from "@/components/Layout";
import { usePathname } from "next/navigation";

type ChromeLink = { label: string; href: string };
type ChromeGroup = { title: string; links: readonly ChromeLink[] };

/** One visible-when-focused link to the page's main content, ahead of the header. */
export function SkipLink() {
  return (
    <a className="ss-skip" href="#main">
      Skip to content
    </a>
  );
}

export function SiteHeader({
  config,
  currentPath,
}: {
  config: { brandLogo?: string | null; nav?: readonly ChromeLink[] };
  currentPath?: string;
}) {
  const pathname = usePathname();
  const path = currentPath ?? pathname ?? "/";
  return (
    <Header
      brand={
        <span className="ss-brand">
          {config.brandLogo ? (
            <img className="brand-logo" src={config.brandLogo} alt="" width={36} height={36} />
          ) : null}
          <span className="brand-name">AI Cover Letter</span>
        </span>
      }
      links={
        <>
          {(config.nav ?? []).map((link) => (
            <a key={link.href} href={link.href} aria-current={link.href === path ? "page" : undefined}>
              {link.label}
            </a>
          ))}
        </>
      }
      menuLabel="Menu"
    />
  );
}

export function SiteFooter({ config }: { config: { footerGroups?: readonly ChromeGroup[]; footerNote?: string | null } }) {
  return (
    <Footer
      smallprint={
        <>
          {config.footerNote ? <p>{config.footerNote}</p> : null}
          <p>© AI Cover Letter</p>
        </>
      }
    >
      {(config.footerGroups ?? []).map((group) => (
        <nav key={group.title} className="cl-footer-group" aria-label={group.title}>
          <h2 className="cl-footer-heading">{group.title}</h2>
          <ul className="cl-footer-links">
            {group.links.map((link) => (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      ))}
    </Footer>
  );
}
