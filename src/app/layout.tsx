import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { DocsNav } from "@/components/docs-nav";
import { DOCS_ORIGIN } from "@/lib/nav";
import { SITE_TITLE } from "@/lib/page-title";
import { AccountSignIn, SiteFooter, SiteHeader } from "@/design/site-chrome";
import { SiteAnalytics } from "@/design/site-analytics";
import { LEGAL_LINKS, siteHref } from "@/design/sites";
import "@/design/tokens.css";
import "@/design/base.css";
import "./docs-layout.css";

export const metadata: Metadata = {
  metadataBase: new URL(DOCS_ORIGIN),
  title: SITE_TITLE,
  description:
    "Documentation for SpeechRelay, the streaming speech-to-text API: quickstart, authentication, the stream protocol, and error handling.",
};

// The browser's own chrome and the platform's form and scrollbar colours:
// paper mode, whatever the system setting is. The value is --color-bg in
// src/design/tokens.css, and tests/viewport.test.ts fails if the two drift.
export const viewport: Viewport = {
  themeColor: "#f4f2ec",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {/* A static site cannot know who you are and must make no network
            call to find out, so it offers the route and claims nothing. */}
        <SiteHeader
          current="docs"
          account={<AccountSignIn href={`${siteHref("app")}/signin`} />}
        />
        {/* The topics belong to the page, not the site header (#229): a
            sidebar beside the article when wide, a disclosure above it when
            narrow. The skip link lands before them, so a keyboard reader
            reaches the topics and then the article. */}
        <main id="main" className="docs-shell">
          <DocsNav />
          <div className="docs-article">{children}</div>
        </main>
        <SiteFooter current="docs" legalLinks={LEGAL_LINKS} />
        <SiteAnalytics />
      </body>
    </html>
  );
}
