"use client";

import { animate, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Entrance motion is CSS driven so the page is fully readable before hydration
 * and with JavaScript switched off. Framer Motion is kept for the count-up and
 * for the index overlay in components/shell.tsx.
 */

export function Rise({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <div className={className ? `rise ${className}` : "rise"} style={{ animationDelay: `${delay}s` }}>
      {children}
    </div>
  );
}

export function Grow({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <div className={className ? `rise ${className}` : "rise"} style={{ animationDelay: `${delay}s` }}>
      {children}
    </div>
  );
}

export function Count({ value, className = "figure" }: { value: number; className?: string }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(value);
  const started = useRef(false);

  useEffect(() => {
    if (reduce || started.current) return;
    started.current = true;
    const controls = animate(0, value, {
      duration: 1.1,
      ease: [0.22, 0.61, 0.36, 1],
      onUpdate: (v) => setShown(Math.round(v)),
      onComplete: () => setShown(value),
    });
    return () => controls.stop();
  }, [value, reduce]);

  return <span className={className}>{new Intl.NumberFormat("en-GB").format(shown)}</span>;
}

export function BarIn({
  left,
  width,
  tone,
  label,
  delay = 0,
}: {
  left: number;
  width: number;
  tone: string;
  label: string;
  delay?: number;
}) {
  return (
    <div
      className="bar bar--grow"
      data-s={tone}
      style={{ left: `${left}%`, width: `${Math.max(width, 4)}%`, animationDelay: `${delay}s` }}
    >
      {label}
    </div>
  );
}

export function RibbonBar({ left, width, state, delay = 0 }: { left: number; width: number; state: string; delay?: number }) {
  return (
    <div
      className="ribbon__bar ribbon__bar--grow"
      data-state={state}
      style={{ left: `${left}%`, width: `${Math.max(width, 2)}%`, animationDelay: `${delay}s` }}
    />
  );
}

export function Stamp({ text }: { text: string }) {
  return <span className="stamp">{text}</span>;
}
