"use client";

import { usePathname } from "next/navigation";
import { NAV_GROUPS } from "@/lib/nav";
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
  return (
    <nav className={styles.nav} aria-label="Documentation">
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
                    aria-current={item.href === current ? "page" : undefined}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}
