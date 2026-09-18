import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DOCS_ORIGIN, NAV_ITEMS } from "@/lib/nav";
import { SITE_TITLE } from "@/lib/page-title";
import { AccountSignIn, SiteFooter, SiteHeader } from "@/design/site-chrome";
import { siteHref } from "@/design/sites";
import "@/design/tokens.css";
import "@/design/base.css";

export const metadata: Metadata = {
  metadataBase: new URL(DOCS_ORIGIN),
  title: SITE_TITLE,
  description:
    "Documentation for SpeechRelay, the streaming speech-to-text API: quickstart, authentication, the stream protocol, and error handling.",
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
          secondaryNav={
            <nav aria-label="Documentation">
              <ul>
                {NAV_ITEMS.map((item) => (
                  <li key={item.href}>
                    <a href={item.href}>{item.label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          }
        />
        <main id="main">{children}</main>
        <SiteFooter current="docs" />
      </body>
    </html>
  );
}
