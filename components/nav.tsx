"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", n: "01", label: "Desk" },
  { href: "/collection", n: "02", label: "Collection" },
  { href: "/loans", n: "03", label: "Loans" },
  { href: "/exhibitions", n: "04", label: "Exhibitions" },
  { href: "/partners", n: "05", label: "Partners" },
  { href: "/request", n: "06", label: "Request" },
];

export function Nav() {
  const path = usePathname() || "/";
  return (
    <nav className="nav" aria-label="Sections">
      {items.map((it) => {
        const active =
          it.href === "/" ? path === "/" : path === it.href || path.startsWith(it.href + "/");
        return (
          <Link key={it.href} href={it.href} data-active={active ? "true" : "false"}>
            <span>{it.n}</span>
            {it.label}
          </Link>
        );
      })}
    </nav>
  );
}
