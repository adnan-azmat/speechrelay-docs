import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DOCS_ORIGIN, NAV_ITEMS } from "@/lib/nav";
import { SITE_TITLE } from "@/lib/page-title";
import { SiteFooter, SiteHeader } from "@/design/site-chrome";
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
        <SiteHeader
          current="docs"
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
        <SiteFooter />
      </body>
    </html>
  );
}
