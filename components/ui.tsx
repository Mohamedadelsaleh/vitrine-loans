import Link from "next/link";
import type { ReactNode } from "react";
import type { ChipTone } from "@/lib/types";

export function Chip({ tone = "plain", children }: { tone?: ChipTone; children: ReactNode }) {
  const cls = tone === "plain" ? "chip" : `chip chip--${tone}`;
  return <span className={cls}>{children}</span>;
}

export function SectionHead({
  n,
  title,
  aside,
  href,
  hrefLabel,
}: {
  n: string;
  title: string;
  aside?: string;
  href?: string;
  hrefLabel?: string;
}) {
  return (
    <div className="head">
      <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
        <span className="head__n">{n}</span>
        <h2 className="h2">{title}</h2>
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
        {aside ? <span className="label">{aside}</span> : null}
        {href ? (
          <Link href={href} className="label" style={{ color: "var(--cobalt)" }}>
            {hrefLabel ?? "All"} →
          </Link>
        ) : null}
      </div>
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="row" style={{ gridTemplateColumns: "1fr" }}>
      <span className="small">{children}</span>
    </div>
  );
}
