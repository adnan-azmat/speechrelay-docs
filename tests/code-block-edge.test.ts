import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/* The code block's edge is the only thing separating it from the prose around
   it, because the inset fill is 1.20:1 against the page, so it takes the strong
   boundary token rather than the quiet block rule (#149). No rendered-output
   test can see a custom property, so the rule is pinned in the stylesheet. */
describe("the docs code-block edge (#149)", () => {
  it("takes the boundary token that meets 3:1, not the block rule", () => {
    const css = readFileSync(
      join(process.cwd(), "src/components/article.module.css"),
      "utf8",
    );
    const block = css.match(/\.codeBlock\s*{([\s\S]*?)}/)?.[1] ?? "";
    expect(block).toContain("border: 1px solid var(--color-control-border)");
    expect(block).not.toContain("var(--color-border)");
  });
});
