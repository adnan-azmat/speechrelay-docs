import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import RootLayout from "@/app/layout";
import { SiteFooter, SiteHeader } from "@/design/site-chrome";
import { DESTINATIONS, LEGAL_LINKS } from "@/design/sites";

// The site nav resolves the route while prerendering; this test has no router,
// so it names the index route, where a site's own link is the current page.
// The rule itself, and every other route, is pinned in speechrelay-www (#135).
vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

describe("site chrome", () => {
  it("renders the product destinations and marks the current surface", () => {
    const html = renderToStaticMarkup(<SiteHeader current="docs" />);
    const nav =
      html.match(/<nav aria-label="Site">([\s\S]*?)<\/nav>/)?.[1] ?? "";
    expect(
      [...nav.matchAll(/<a href="([^"]+)"/g)].map((match) => match[1]),
    ).toEqual(DESTINATIONS.map((destination) => destination.href));
    expect(nav).not.toContain("Dashboard");
    expect(nav).not.toContain("status.speechrelay.online");
    expect(nav).toContain('aria-current="page"');
  });

  it("passes the published legal pages to the footer (#177)", () => {
    const html = renderToStaticMarkup(
      <RootLayout>
        <p>Docs</p>
      </RootLayout>,
    );
    for (const link of LEGAL_LINKS)
      expect(html).toContain(`href="${link.href}"`);
  });

  it("provides a skip link, named navigation, one main landmark, and one page heading", () => {
    const html = renderToStaticMarkup(
      <>
        <SiteHeader current="docs" />
        <main id="main">
          <h1>Example</h1>
        </main>
        <SiteFooter />
      </>,
    );
    expect(html).toContain('href="#main"');
    expect(html).toContain('aria-label="Site"');
    expect(html.match(/<main /g) ?? []).toHaveLength(1);
    expect(html.match(/<h1>/g) ?? []).toHaveLength(1);
  });
});
