import type { ReactNode } from "react";
import type { ChipTone } from "@/lib/types";

export function Chip({ tone = "plain", children }: { tone?: ChipTone; children: ReactNode }) {
  const cls = tone === "plain" ? "chip" : `chip chip--${tone}`;
  return <span className={cls}>{children}</span>;
}
