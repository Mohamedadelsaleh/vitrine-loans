"use client";

import { animate, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";

const EASE = [0.22, 0.61, 0.36, 1] as const;

export function Rise({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

export function Grow({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ scaleX: 0 }}
      animate={{ scaleX: 1 }}
      style={{ transformOrigin: "left center" }}
      transition={{ duration: 0.8, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

export function Count({ value, className = "figure" }: { value: number; className?: string }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? value : 0);
  useEffect(() => {
    if (reduce) {
      setShown(value);
      return;
    }
    const controls = animate(0, value, {
      duration: 1.2,
      ease: EASE,
      onUpdate: (v) => setShown(Math.round(v)),
    });
    return () => controls.stop();
  }, [value, reduce]);
  return <span className={className}>{new Intl.NumberFormat("en-GB").format(shown)}</span>;
}

export function BarIn({ left, width, tone, label, delay = 0 }: { left: number; width: number; tone: string; label: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className="bar"
      data-s={tone}
      initial={reduce ? undefined : { opacity: 0, scaleX: 0.2 }}
      animate={{ opacity: 1, scaleX: 1 }}
      style={{ left: `${left}%`, width: `${Math.max(width, 4)}%`, transformOrigin: "left center" }}
      transition={{ duration: 0.7, delay, ease: EASE }}
    >
      {label}
    </motion.div>
  );
}

export function RibbonBar({ left, width, state, delay = 0 }: { left: number; width: number; state: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className="ribbon__bar"
      data-state={state}
      initial={reduce ? undefined : { scaleX: 0 }}
      animate={{ scaleX: 1 }}
      style={{ left: `${left}%`, width: `${Math.max(width, 2)}%`, transformOrigin: "left center" }}
      transition={{ duration: 0.8, delay, ease: EASE }}
    />
  );
}

export function Stamp({ text }: { text: string }) {
  const reduce = useReducedMotion();
  if (reduce) return <span className="stamp">{text}</span>;
  return (
    <motion.span
      className="stamp"
      initial={{ opacity: 0, scale: 1.4 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.1 }}
    >
      {text}
    </motion.span>
  );
}
