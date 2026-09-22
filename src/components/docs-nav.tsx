"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { NAV_GROUPS, NAV_ITEMS } from "@/lib/nav";
import styles from "./docs-nav.module.css";

// The topic nav is the only thing on a docs page that depends on the current
// route, and a layout cannot read the pathname, so this is the one client
// component. Next resolves usePathname while prerendering every static route,
// so the marker is in the served HTML, and the links themselves need no
// JavaScript.
export function DocsNav() {
  return <DocsNavList current={usePathname()} />;
}

export function DocsNavList({ current }: { current: string | null }) {
  const disclosure = useRef<HTMLDetailsElement>(null);
  const topic = NAV_ITEMS.find((item) => item.href === current)?.label;

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 48rem)");
    const sync = () => {
      const details = disclosure.current;
      if (!details) return;
      const restoreFocus =
        !wide.matches && details.contains(document.activeElement);
      details.open = wide.matches;
      if (restoreFocus) details.querySelector("summary")?.focus();
    };
    sync();
    wide.addEventListener("change", sync);
    return () => wide.removeEventListener("change", sync);
  }, []);

  return (
    <nav aria-label="Documentation">
      <details
        className={styles.disclosure}
        ref={disclosure}
        onKeyDown={(event) => {
          if (
            event.key === "Escape" &&
            event.currentTarget.open &&
            !window.matchMedia("(min-width: 48rem)").matches
          ) {
            event.preventDefault();
            event.stopPropagation();
            event.currentTarget.open = false;
            event.currentTarget.querySelector("summary")?.focus();
          }
        }}
      >
        <summary className={styles.summary}>
          Documentation topics{topic ? ` — ${topic}` : ""}
        </summary>
        <div className={styles.groups}>
          {NAV_GROUPS.map((group) => {
            const groupId = `docs-nav-${group.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
            return (
              <div className={styles.group} key={group.label}>
                <span className={styles.groupLabel} id={groupId}>
                  {group.label}
                </span>
                <ul className={styles.list} aria-labelledby={groupId}>
                  {group.items.map((item) => (
                    <li key={item.href}>
                      <a
                        href={item.href}
                        className={styles.link}
                        aria-current={
                          item.href === current ? "page" : undefined
                        }
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </details>
    </nav>
  );
}
