import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { DocsNav } from "@/components/docs-nav";
import { DOCS_ORIGIN } from "@/lib/nav";
import { SITE_TITLE } from "@/lib/page-title";
import { AccountSignIn, SiteFooter, SiteHeader } from "@/design/site-chrome";
import { LEGAL_LINKS, siteHref } from "@/design/sites";
import "@/design/tokens.css";
import "@/design/base.css";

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
          secondaryNav={<DocsNav />}
        />
        <main id="main">{children}</main>
        <SiteFooter current="docs" legalLinks={LEGAL_LINKS} />
      </body>
    </html>
  );
}
