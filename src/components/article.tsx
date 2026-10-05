import type { ReactNode } from "react";
import type { Block, DocPage } from "@/lib/content/blocks";
import { breadcrumbJsonLd } from "@/lib/breadcrumbs";
import { NAV_ITEMS } from "@/lib/nav";
import { CodeBlock } from "./code-block";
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

// Long reference pages get a contents list; a short page's headings are
// visible without one, and a list of three entries is furniture (#122).
const CONTENTS_HEADING_THRESHOLD = 4;

type Heading = Extract<Block, { kind: "heading" }>;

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

// tabIndex -1 makes the heading the focus target of its own fragment: opening
// or activating the anchor moves focus with the viewport, so a keyboard reader
// lands in the section instead of staying above it.
function HeadingView({ heading }: { heading: Heading }) {
  return (
    <h2 id={heading.id} tabIndex={-1}>
      {heading.text}{" "}
      <a
        className={styles.anchor}
        href={`#${heading.id}`}
        aria-label={`Link to ${heading.text}`}
      >
        #
      </a>
    </h2>
  );
}

function Contents({ headings }: { headings: readonly Heading[] }) {
  return (
    <nav className={styles.contents} aria-labelledby="page-contents">
      <p className={styles.contentsLabel} id="page-contents">
        On this page
      </p>
      <ul>
        {headings.map((heading) => (
          <li key={heading.id}>
            <a href={`#${heading.id}`}>{heading.text}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function PageNav({ path }: { path: string }) {
  const index = NAV_ITEMS.findIndex((item) => item.href === path);
  if (index === -1) return null;
  const previous = index > 0 ? NAV_ITEMS[index - 1] : undefined;
  const next = index < NAV_ITEMS.length - 1 ? NAV_ITEMS[index + 1] : undefined;
  return (
    <nav className={styles.pager} aria-label="Documentation pages">
      {previous ? (
        <a className={styles.pagerLink} href={previous.href} rel="prev">
          <span className={styles.pagerLabel}>Previous</span>
          <span className={styles.pagerTitle}>{previous.label}</span>
        </a>
      ) : null}
      {next ? (
        <a
          className={`${styles.pagerLink} ${styles.pagerNext}`}
          href={next.href}
          rel="next"
        >
          <span className={styles.pagerLabel}>Next</span>
          <span className={styles.pagerTitle}>{next.label}</span>
        </a>
      ) : null}
    </nav>
  );
}

function BlockView({ block }: { block: Block }) {
  switch (block.kind) {
    case "heading":
      return <HeadingView heading={block} />;
    case "paragraph":
      return <p>{rich(block.text)}</p>;
    case "list": {
      const items = block.items.map((item, index) => (
        <li key={index}>{rich(item)}</li>
      ));
      return block.ordered ? <ol>{items}</ol> : <ul>{items}</ul>;
    }
    case "code":
      return block.disclosure ? (
        <details className={styles.codeDisclosure}>
          <summary>{block.disclosure}</summary>
          <CodeBlock code={block.code} lang={block.lang} />
        </details>
      ) : (
        <CodeBlock code={block.code} lang={block.lang} />
      );
  }
}

// `path` is the route the page is served at. It is passed rather than read
// from the route because the renderer is a server component and stays one:
// a client component would ship every page's text in its JavaScript.
export function Article({ page, path }: { page: DocPage; path: string }) {
  const headings = page.blocks.filter(
    (block): block is Heading => block.kind === "heading",
  );
  const breadcrumbs = breadcrumbJsonLd(path);
  return (
    <article className={styles.article}>
      {/* The route's place in the docs hierarchy, as static markup for
          crawlers. It is generated from NAV_ITEMS, and omitted for a route the
          nav does not carry (#156). */}
      {breadcrumbs ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: breadcrumbs }}
        />
      ) : null}
      <h1>{page.title}</h1>
      <p>{rich(page.lede)}</p>
      {headings.length > CONTENTS_HEADING_THRESHOLD ? (
        <Contents headings={headings} />
      ) : null}
      {page.blocks.map((block, index) => (
        <BlockView
          key={block.kind === "heading" ? block.id : index}
          block={block}
        />
      ))}
      <PageNav path={path} />
    </article>
  );
}
