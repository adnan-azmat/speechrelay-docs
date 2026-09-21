"use client";

import { useState } from "react";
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

export function CodeBlock({ code, lang }: { code: string; lang?: string }) {
  const [result, setResult] = useState<CopyResult | null>(null);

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
          <button
            type="button"
            className={styles.copyButton}
            onClick={async () =>
              setResult(await copyText(code, navigator.clipboard))
            }
          >
            Copy
          </button>
        </span>
      </div>
      {/* A focused scroll container: a long line stays reachable by keyboard
          at 375px, where the block scrolls instead of the page. */}
      <pre
        className={styles.code}
        tabIndex={0}
        aria-label={lang ? `${lang} code sample` : "Code sample"}
      >
        <code>{code}</code>
      </pre>
    </figure>
  );
}
