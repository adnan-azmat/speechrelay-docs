import Link from "next/link";
import chrome from "@/design/site-chrome.module.css";
import { NOT_FOUND } from "@/lib/content/route-states";

// A branded 404 in the docs chrome replaces Next's stock body (#167). It is an
// article like any reference page, so its title takes the same heading step.
export default function NotFound() {
  return (
    <article>
      <h1>{NOT_FOUND.title}</h1>
      <p>{NOT_FOUND.body}</p>
      <p className={chrome.actions}>
        <Link className={chrome.button} href="/">
          {NOT_FOUND.back}
        </Link>
      </p>
    </article>
  );
}
