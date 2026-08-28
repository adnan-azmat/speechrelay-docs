import type { Metadata } from "next";
import type { ReactNode } from "react";
import { NAV_ITEMS } from "@/lib/nav";

export const metadata: Metadata = {
  title: "SpeechRelay Docs",
  description:
    "Documentation for SpeechRelay, the streaming speech-to-text API: quickstart, authentication, the stream protocol, and error handling.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <header>
          <p>SpeechRelay Docs</p>
          <nav aria-label="Documentation">
            <ul>
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <a href={item.href}>{item.label}</a>
                </li>
              ))}
            </ul>
          </nav>
        </header>
        <main>{children}</main>
        <footer>
          <p>Protocol content reflects SpeechRelay API protocol v1.</p>
        </footer>
      </body>
    </html>
  );
}
