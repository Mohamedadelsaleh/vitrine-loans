"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { ThemeToggle } from "@/components/theme";

export const SECTIONS = [
  { href: "/", label: "The desk", note: "What is out of the building and what needs a decision today" },
  { href: "/collection", label: "The collection", note: "Twenty-four accessioned objects, shelf by shelf" },
  { href: "/loans", label: "The register", note: "Every loan on one time line, from request to return" },
  { href: "/exhibitions", label: "Exhibitions", note: "Where the objects travel, and when" },
  { href: "/partners", label: "Institutions", note: "The borrowers we lend to" },
  { href: "/request", label: "Log a request", note: "Put an object forward for a loan" },
];

export function Strip() {
  const path = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const current =
    SECTIONS.find((s) => (s.href === "/" ? path === "/" : path.startsWith(s.href))) ?? SECTIONS[0];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header className="strip">
        <div className="wrap strip__in">
          <Link href="/" className="mark" aria-label="Vitrine, the collection desk">
            <span className="mark__name">Vitrine</span>
            <span className="mark__rule" aria-hidden />
            <span className="mark__where">Meridian Museum of Decorative Arts</span>
          </Link>
          <div className="strip__tools">
            <span className="strip__section">{current.label}</span>
            <ThemeToggle />
            <button className="indexbtn" onClick={() => setOpen(true)} aria-expanded={open}>
              <i aria-hidden />
              Index
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.nav
            className="sheetnav"
            initial={reduce ? { opacity: 1 } : { opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -14 }}
            transition={{ duration: 0.34, ease: [0.22, 0.61, 0.36, 1] }}
            aria-label="Sections"
          >
            <div className="sheetnav__top">
              <span className="sheetnav__label">Vitrine — index of sections</span>
              <button className="sheetnav__close" onClick={() => setOpen(false)}>
                Close
              </button>
            </div>
            <div className="sheetnav__list">
              {SECTIONS.map((s, i) => {
                const active = s.href === "/" ? path === "/" : path.startsWith(s.href);
                return (
                  <motion.div
                    key={s.href}
                    initial={reduce ? undefined : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.04 * i, duration: 0.4 }}
                  >
                    <Link
                      href={s.href}
                      className="sheetnav__item"
                      data-active={active ? "true" : "false"}
                      onClick={() => setOpen(false)}
                    >
                      <b>{s.label}</b>
                      <small>{s.note}</small>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
            <div className="sheetnav__foot">Collection and loan desk · live database</div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}

export function Pager() {
  const path = usePathname() || "/";
  const i = SECTIONS.findIndex((s) => (s.href === "/" ? path === "/" : path.startsWith(s.href)));
  const next = SECTIONS[(i + 1 + SECTIONS.length) % SECTIONS.length];
  const prev = SECTIONS[(i - 1 + SECTIONS.length) % SECTIONS.length];
  return (
    <div className="wrap">
      <div className="pager">
        <Link href={prev.href} className="pager__back">
          ← {prev.label}
        </Link>
        <Link href={next.href} className="pager__next">
          <span>Next</span>
          <b>{next.label}</b>
        </Link>
      </div>
    </div>
  );
}
