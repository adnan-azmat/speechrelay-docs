"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import styles from "./article.module.css";

type CopyResult = { tone: "success" | "danger"; text: string };

// The clipboard is not available on every page load: it needs a secure context
// and, in some browsers, permission. Extracting the attempt keeps the failure
// paths testable without a DOM, and the code block itself stays selectable, so
// a reader is never left without a way to copy it.
export async function copyText(
  text: string,
  clipboard: Pick<Clipboard, "writeText"> | undefined,
): Promise<CopyResult> {
  if (!clipboard) {
    return {
      tone: "danger",
      text: "Copy is unavailable here — select the code and copy it.",
    };
  }
  try {
    await clipboard.writeText(text);
    return { tone: "success", text: "Copied" };
  } catch {
    return {
      tone: "danger",
      text: "Copy failed — select the code and copy it.",
    };
  }
}

// A block becomes a tab stop only when part of it is off-screen: a short block
// that fits would otherwise add a dead stop to the tab order (#143). The
// comparison is extracted so the focusable and non-focusable branches can be
// rendered and asserted without a DOM, which this repository's fast tier has
// none of.
export function overflows(size: {
  scrollWidth: number;
  clientWidth: number;
}): boolean {
  return size.scrollWidth > size.clientWidth;
}

export function CodeBlockView({
  code,
  lang,
  result,
  scrollable,
  containerRef,
  onCopy,
}: {
  code: string;
  lang?: string;
  result: CopyResult | null;
  scrollable: boolean;
  containerRef: RefObject<HTMLPreElement | null>;
  onCopy: () => void;
}) {
  const label = lang ? `${lang} code sample` : "Code sample";
  return (
    <figure className={styles.codeBlock}>
      <div className={styles.codeBar}>
        <span className={styles.codeLang}>{lang ?? "text"}</span>
        <span className={styles.codeControls}>
          {/* role="status" is the announcement: the same text a sighted reader
              sees, so the two never have to be kept in step. */}
          <span
            className={styles.codeResult}
            data-tone={result?.tone}
            role="status"
          >
            {result?.text ?? ""}
          </span>
          <button type="button" className={styles.copyButton} onClick={onCopy}>
            Copy
          </button>
        </span>
      </div>
      {/* Focus and the region role belong together: a keyboard reader can only
          reach the part that is off-screen from inside the scrolling box, and a
          bare focus stop with no role or name tells them nothing. A block that
          fits gets neither. */}
      <pre
        ref={containerRef}
        className={styles.code}
        tabIndex={scrollable ? 0 : undefined}
        role={scrollable ? "region" : undefined}
        aria-label={scrollable ? label : undefined}
      >
        <code>{code}</code>
      </pre>
    </figure>
  );
}

export function CodeBlock({ code, lang }: { code: string; lang?: string }) {
  const [result, setResult] = useState<CopyResult | null>(null);
  const [scrollable, setScrollable] = useState(false);
  const containerRef = useRef<HTMLPreElement>(null);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const measure = () => setScrollable(overflows(element));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    // A swapped font changes how wide the code is without changing the
    // element's own box, so ResizeObserver alone would miss the transition
    // from fitting to overflowing.
    void document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, []);

  return (
    <CodeBlockView
      code={code}
      lang={lang}
      result={result}
      scrollable={scrollable}
      containerRef={containerRef}
      onCopy={() => {
        void copyText(code, navigator.clipboard).then(setResult);
      }}
    />
  );
}
