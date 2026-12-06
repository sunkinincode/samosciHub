"use client";

import React, { useEffect, useRef, useState } from "react";

type SurfaceTone = "paper" | "ink";

interface PixelDissolveDividerProps {
  from: SurfaceTone;
  to: SurfaceTone;
}

const COLS = 32;
const ROWS = 3;

const SURFACE_HEX: Record<SurfaceTone, string> = {
  paper: "#F4F4F0",
  ink: "#080B11",
};

function isSparkCell(row: number, col: number): boolean {
  return row === 1 && (col === 5 || col === 13 || col === 21 || col === 27);
}

function getTransitionState(row: number, col: number, visible: boolean): {
  showTo: boolean;
  delayMs: number;
} {
  // Deterministic staggered checkerboard threshold across the 3 rows
  const hash = (row * 37 + col * 19) % 100;
  const threshold = row === 0 ? 72 : row === 1 ? 45 : 18;
  const showTo = visible ? hash >= threshold : row === 2 && col % 5 === 0;
  const delayMs = ((col * 17 + row * 41) % 12) * 35;
  return { showTo, delayMs };
}

/**
 * Architectural pixel-block dissolve seam between alternating light and dark sections.
 */
export function PixelDissolveDivider({ from, to }: PixelDissolveDividerProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    setReducedMotion(prefersReduced);
    if (prefersReduced) {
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

  const fromHex = SURFACE_HEX[from];
  const toHex = SURFACE_HEX[to];

  return (
    <div
      ref={ref}
      aria-hidden="true"
      style={{
        background: `linear-gradient(to bottom, ${fromHex} 50%, ${toHex} 50%)`,
      }}
      className="relative w-full h-[24px] sm:h-[30px] overflow-hidden select-none"
    >
      <div
        className="grid h-full w-full"
        style={{
          gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${ROWS}, minmax(0, 1fr))`,
        }}
      >
        {Array.from({ length: ROWS * COLS }, (_, idx) => {
          const row = Math.floor(idx / COLS);
          const col = idx % COLS;
          const spark = isSparkCell(row, col);
          const { showTo, delayMs } = getTransitionState(row, col, visible);
          const cellBg = spark
            ? visible
              ? "#FFE600"
              : fromHex
            : showTo
              ? toHex
              : fromHex;

          return (
            <span
              key={idx}
              style={{
                backgroundColor: cellBg,
                transitionProperty: reducedMotion
                  ? "none"
                  : "background-color, opacity",
                transitionDuration: reducedMotion ? "0ms" : "320ms",
                transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
                transitionDelay: reducedMotion ? "0ms" : `${delayMs}ms`,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
