import { describe, expect, it } from "vitest";
import { DOC_PAGES } from "@/lib/content";

describe("content modules", () => {
  it("every page has a title, a lede, and non-empty blocks", () => {
    for (const [route, page] of Object.entries(DOC_PAGES)) {
      expect(page.title.trim().length, `${route} title`).toBeGreaterThan(0);
      expect(page.lede.trim().length, `${route} lede`).toBeGreaterThan(0);
      expect(page.blocks.length, `${route} blocks`).toBeGreaterThan(0);
      for (const block of page.blocks) {
        switch (block.kind) {
          case "paragraph":
            expect(
              block.text.trim().length,
              `${route} paragraph`,
            ).toBeGreaterThan(0);
            break;
          case "heading":
            expect(
              block.text.trim().length,
              `${route} heading`,
            ).toBeGreaterThan(0);
            expect(
              block.id.trim().length,
              `${route} heading id`,
            ).toBeGreaterThan(0);
            break;
          case "list":
            expect(block.items.length, `${route} list`).toBeGreaterThan(0);
            for (const item of block.items) {
              expect(item.trim().length, `${route} list item`).toBeGreaterThan(
                0,
              );
            }
            break;
          case "code":
            expect(block.code.trim().length, `${route} code`).toBeGreaterThan(
              0,
            );
            break;
        }
      }
    }
  });

  it("heading ids are unique within each page", () => {
    for (const [route, page] of Object.entries(DOC_PAGES)) {
      const ids = page.blocks.flatMap((block) =>
        block.kind === "heading" ? [block.id] : [],
      );
      expect(new Set(ids).size, `${route} heading ids`).toBe(ids.length);
    }
  });
});
