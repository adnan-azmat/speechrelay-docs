import type { ReactNode } from "react";
import type { Block, DocPage } from "@/lib/content/blocks";
import styles from "./article.module.css";

// Prose may mark inline code with backticks; this renderer turns `code`
// segments into <code> elements. The prose itself stays in src/lib/content.
function rich(text: string): ReactNode {
  return text
    .split(/(`[^`]+`)/g)
    .map((part, index) =>
      part.length > 1 && part.startsWith("`") && part.endsWith("`") ? (
        <code key={index}>{part.slice(1, -1)}</code>
      ) : (
        part
      ),
    );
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
