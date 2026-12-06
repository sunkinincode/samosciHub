"use client";

import React, { useEffect, useRef, useState } from "react";

const SCRAMBLE_GLYPHS = "0123456789ABCDEF//·:";

interface CadScrambleTextProps {
  text: string;
  triggerKey?: string | number;
  className?: string;
  durationMs?: number;
}

/**
 * Technical ASCII/numeric scramble-decode readout on scroll reveal or triggerKey update.
 * Preserves whitespace, punctuation delimiters, and never mutates Thai copy.
 */
export function CadScrambleText({
  text,
  triggerKey,
  className = "",
  durationMs = 420,
}: CadScrambleTextProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [rendered, setRendered] = useState(text);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRendered(text);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setInView(entry.isIntersecting);
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [text]);

  useEffect(() => {
    if (!inView) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRendered(text);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = durationMs > 0 ? Math.min(1, elapsed / durationMs) : 1;
      const resolvedCount = Math.floor(progress * text.length);

      let out = "";
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (i < resolvedCount || ch === " " || ch === "·" || ch === "/") {
          out += ch;
        } else {
          out += SCRAMBLE_GLYPHS[Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)];
        }
      }

      setRendered(out);

      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        setRendered(text);
        rafId = 0;
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [inView, text, triggerKey, durationMs]);

  return (
    <span ref={ref} className={className}>
      {rendered}
    </span>
  );
}

interface CadDrawFrameProps {
  children: React.ReactNode;
  className?: string;
  strokeColor?: string;
}

/**
 * SVG stroke-dashoffset architectural frame overlay that draws around a panel on scroll.
 */
export function CadDrawFrame({
  children,
  className = "",
  strokeColor = "rgba(255, 230, 0, 0.45)",
}: CadDrawFrameProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }

    const rect = node.getBoundingClientRect();
    if (rect.top < window.innerHeight + 24 && rect.bottom > -24) {
      setVisible(true);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px 24px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`relative ${className}`}>
      {children}

      {/* Animated SVG Perimeter Trace */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full z-20"
        preserveAspectRatio="none"
      >
        <rect
          x="0.5"
          y="0.5"
          width="99%"
          height="99%"
          fill="none"
          stroke={strokeColor}
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
          pathLength={100}
          style={{
            strokeDasharray: 100,
            strokeDashoffset: visible ? 0 : 100,
            transition: "stroke-dashoffset 900ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
      </svg>

      {/* 4 Architectural Corner Ticks */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-[1px] -left-[1px] z-20 h-2.5 w-2.5 border-t-2 border-l-2 border-[var(--accent)] transition-opacity duration-500 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-[1px] -right-[1px] z-20 h-2.5 w-2.5 border-t-2 border-r-2 border-[var(--accent)] transition-opacity duration-500 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-[1px] -left-[1px] z-20 h-2.5 w-2.5 border-b-2 border-l-2 border-[var(--accent)] transition-opacity duration-500 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-[1px] -right-[1px] z-20 h-2.5 w-2.5 border-b-2 border-r-2 border-[var(--accent)] transition-opacity duration-500 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}

interface CadSectionRuleProps {
  label?: string;
  tone?: "dark" | "light";
  className?: string;
}

/**
 * Center-out CAD calibration divider with diamond center mark and optional scramble tag.
 */
export function CadSectionRule({
  label,
  tone = "dark",
  className = "",
}: CadSectionRuleProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const lineClass =
    tone === "dark" ? "bg-white/15" : "bg-[#080B11]/15";
  const labelClass =
    tone === "dark"
      ? "text-slate-400 border-white/15 bg-[var(--bg-ink)]"
      : "text-[var(--ink-secondary)] border-[#080B11]/15 bg-[var(--bg-paper)]";

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`flex items-center gap-3 w-full ${className}`}
    >
      <span
        className={`h-[1px] flex-1 origin-right transition-transform duration-700 ease-out will-change-transform ${lineClass} ${
          visible ? "scale-x-100" : "scale-x-0"
        }`}
      />
      <span className="flex items-center gap-2 shrink-0">
        <span
          className={`h-2 w-2 rotate-45 bg-[var(--accent)] transition-transform duration-500 ${
            visible ? "scale-100" : "scale-0"
          }`}
        />
        {label && (
          <span
            className={`border px-2 py-0.5 font-mono text-[10px] font-semibold tracking-[0.14em] ${labelClass}`}
          >
            <CadScrambleText text={label} durationMs={460} />
          </span>
        )}
      </span>
      <span
        className={`h-[1px] flex-1 origin-left transition-transform duration-700 ease-out will-change-transform ${lineClass} ${
          visible ? "scale-x-100" : "scale-x-0"
        }`}
      />
    </div>
  );
}
