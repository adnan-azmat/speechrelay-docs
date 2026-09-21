import type { ReactNode } from "react";
import type { Block, DocPage } from "@/lib/content/blocks";
import styles from "./article.module.css";

// Prose may mark inline code with backticks and a link with [label](href);
// this renderer turns them into <code> and <a> elements. The prose itself
// stays in src/lib/content.
//
// The link pattern accepts only site-relative paths and https URLs, so the
// renderer cannot emit another scheme. The relative branch rejects `//` and
// `/\` because a browser reads both as protocol-relative. Whether an absolute
// URL is one of ours is deliberately not decided here:
// tests/content-policy.test.tsx asserts the origin of every URL a page renders
// (#153).
const INLINE_LINK =
  /(`[^`]+`|\[[^\]]+\]\((?:\/(?![/\\])[^)\s]*|https:\/\/[^)\s]+)\))/g;

function rich(text: string): ReactNode {
  return text.split(INLINE_LINK).map((part, index) => {
    if (part.length > 1 && part.startsWith("`") && part.endsWith("`")) {
      return <code key={index}>{part.slice(1, -1)}</code>;
    }
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
    if (link) {
      return (
        <a key={index} href={link[2]}>
          {link[1]}
        </a>
      );
    }
    return part;
  });
}

function BlockView({ block }: { block: Block }) {
  switch (block.kind) {
    case "heading":
      return <h2 id={block.id}>{block.text}</h2>;
    case "paragraph":
      return <p>{rich(block.text)}</p>;
    case "list": {
      const items = block.items.map((item, index) => (
        <li key={index}>{rich(item)}</li>
      ));
      return block.ordered ? <ol>{items}</ol> : <ul>{items}</ul>;
    }
    case "code":
      return (
        <pre>
          <code>{block.code}</code>
        </pre>
      );
  }
}

export function Article({ page }: { page: DocPage }) {
  return (
    <article className={styles.article}>
      <h1>{page.title}</h1>
      <p>{page.lede}</p>
      {page.blocks.map((block, index) => (
        <BlockView
          key={block.kind === "heading" ? block.id : index}
          block={block}
        />
      ))}
    </article>
  );
}
