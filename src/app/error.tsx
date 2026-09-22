"use client";

import Link from "next/link";
import { useEffect } from "react";
import chrome from "@/design/site-chrome.module.css";
import { ROUTE_ERROR } from "@/lib/content/route-states";

// The docs error boundary (#167): it says what happened and offers a retry,
// inside the site's own chrome rather than the framework's default screen.
export default function Error({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <article>
      <h1>{ROUTE_ERROR.title}</h1>
      <p>{ROUTE_ERROR.body}</p>
      <p className={chrome.actions}>
        <button className={chrome.button} type="button" onClick={() => retry()}>
          {ROUTE_ERROR.retry}
        </button>
        <Link className={chrome.buttonSecondary} href="/">
          {ROUTE_ERROR.back}
        </Link>
      </p>
    </article>
  );
}
