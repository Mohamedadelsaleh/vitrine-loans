"use client";

import { animate, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";

const EASE = [0.22, 0.61, 0.36, 1] as const;

export function Reveal({
  children,
  delay = 0,
  y = 12,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

export function Rule({ delay = 0, className = "rule" }: { delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className} />;
  return (
    <motion.div
      className={className}
      initial={{ scaleX: 0 }}
      animate={{ scaleX: 1 }}
      style={{ transformOrigin: "left center" }}
      transition={{ duration: 0.7, delay, ease: EASE }}
    />
  );
}

export function Count({
  value,
  className = "stat mono",
  duration = 1.1,
}: {
  value: number;
  className?: string;
  duration?: number;
}) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? value : 0);
  const node = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (reduce) {
      setShown(value);
      return;
    }
    const controls = animate(0, value, {
      duration,
      ease: EASE,
      onUpdate: (v) => setShown(Math.round(v)),
    });
    return () => controls.stop();
  }, [value, duration, reduce]);

  return (
    <span className={className} ref={node}>
      {new Intl.NumberFormat("en-GB").format(shown)}
    </span>
  );
}

export function Stamp({ text }: { text: string }) {
  const reduce = useReducedMotion();
  if (reduce) return <span className="stamp">{text}</span>;
  return (
    <motion.span
      className="stamp"
      initial={{ opacity: 0, scale: 1.5, rotate: -10 }}
      animate={{ opacity: 1, scale: 1, rotate: -4 }}
      transition={{ type: "spring", stiffness: 320, damping: 18, delay: 0.15 }}
    >
      {text}
    </motion.span>
  );
}

export function BarFill({ ratio, delay = 0.1 }: { ratio: number; delay?: number }) {
  const reduce = useReducedMotion();
  const clamped = Math.max(0, Math.min(1, ratio));
  return (
    <motion.div
      className="bar__fill"
      initial={reduce ? { scaleX: clamped } : { scaleX: 0 }}
      animate={{ scaleX: clamped }}
      style={{ transformOrigin: "left center" }}
      transition={{ duration: 0.8, delay, ease: EASE }}
    />
  );
}
