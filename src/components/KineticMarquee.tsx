"use client";

import React, { useEffect, useRef } from "react";

interface TickerItem {
  text: string;
  variant: "title" | "badge" | "meta";
  sep: "diamond" | "slash";
}

const TICKER_ITEMS: TickerItem[] = [
  { text: "SAMO SCI 69", variant: "badge", sep: "slash" },
  { text: "สโมสรนักศึกษาคณะวิทยาศาสตร์", variant: "title", sep: "diamond" },
  { text: "PSU HAT YAI", variant: "meta", sep: "slash" },
  { text: "มหาวิทยาลัยสงขลานครินทร์ วิทยาเขตหาดใหญ่", variant: "title", sep: "diamond" },
  { text: "ตึกฟักทอง", variant: "title", sep: "slash" },
  { text: "ลานแปดเหลี่ยม", variant: "title", sep: "diamond" },
];

const BASE_SPEED_PX_PER_SEC = -52;

/**
 * Full-bleed yellow architectural ticker with seamless ultrawide looping,
 * editorial typographic hierarchy, edge fade masks, and scroll-velocity physics.
 */
export function KineticMarquee() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const halfWidthRef = useRef(0);
  const offsetRef = useRef(0);
  const velocityRef = useRef(BASE_SPEED_PX_PER_SEC);
  const boostRef = useRef(0);
  const hoveredRef = useRef(false);
  const inViewRef = useRef(true);

  useEffect(() => {
    const containerEl = containerRef.current;
    const trackEl = trackRef.current;
    if (!containerEl || !trackEl) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      trackEl.style.transform = "translate3d(0, 0, 0)";
      return;
    }

    const measure = () => {
      halfWidthRef.current = trackEl.scrollWidth / 2;
    };
    measure();

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(measure)
        : null;
    resizeObserver?.observe(trackEl);
    window.addEventListener("resize", measure, { passive: true });

    let lastScrollY = window.scrollY;
    let rafId = 0;
    let lastTime = 0;

    const onScroll = () => {
      const currentY = window.scrollY;
      const deltaY = currentY - lastScrollY;
      lastScrollY = currentY;
      if (deltaY === 0) return;
      // Scroll down accelerates leftward; scroll up nudges/reverses rightward.
      const nextBoost = boostRef.current - deltaY * 6.5;
      boostRef.current = Math.max(-420, Math.min(420, nextBoost));
    };

    const tick = (now: number) => {
      if (!inViewRef.current || document.hidden) {
        rafId = 0;
        lastTime = 0;
        return;
      }

      if (lastTime === 0) {
        lastTime = now;
      }
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      // Exponentially decay scroll impulse back toward steady drift.
      boostRef.current *= Math.exp(-5.5 * dt);
      if (Math.abs(boostRef.current) < 0.25) {
        boostRef.current = 0;
      }

      const targetVelocity = hoveredRef.current
        ? 0
        : BASE_SPEED_PX_PER_SEC + boostRef.current;

      const smoothFactor = 1 - Math.exp(-10 * dt);
      velocityRef.current +=
        (targetVelocity - velocityRef.current) * smoothFactor;

      const halfWidth = halfWidthRef.current;
      if (halfWidth > 0) {
        let nextOffset = offsetRef.current + velocityRef.current * dt;
        while (nextOffset < -halfWidth) nextOffset += halfWidth;
        while (nextOffset >= 0) nextOffset -= halfWidth;
        offsetRef.current = nextOffset;
        trackEl.style.transform = `translate3d(${nextOffset.toFixed(2)}px, 0, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!rafId && inViewRef.current && !document.hidden) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          inViewRef.current = entry.isIntersecting;
          if (entry.isIntersecting) {
            startLoop();
          }
        }
      },
      { rootMargin: "100px" }
    );
    observer.observe(containerEl);

    const onVisibilityChange = () => {
      if (!document.hidden) {
        startLoop();
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    startLoop();

    return () => {
      observer.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      onMouseEnter={() => {
        hoveredRef.current = true;
      }}
      onMouseLeave={() => {
        hoveredRef.current = false;
      }}
      className="relative z-10 w-full border-y border-[#080B11]/20 bg-[var(--accent)] text-[var(--ink-primary)] py-2.5 sm:py-3 overflow-hidden select-none"
    >
      {/* Edge Fade Masks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 sm:w-20 bg-gradient-to-r from-[#FFE600] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 sm:w-20 bg-gradient-to-l from-[#FFE600] to-transparent"
      />

      {/* Double half-track, each repeating the sequence twice for ultrawide zero-gap looping */}
      <div
        ref={trackRef}
        className="flex w-max items-center will-change-transform"
      >
        {[0, 1].map((halfIdx) => (
          <div key={halfIdx} className="flex items-center shrink-0">
            {[0, 1].map((repIdx) => (
              <div
                key={`${halfIdx}-${repIdx}`}
                className="flex items-center shrink-0"
              >
                {TICKER_ITEMS.map((item, idx) => (
                  <span
                    key={`${halfIdx}-${repIdx}-${idx}-${item.text}`}
                    className="inline-flex items-center gap-4 sm:gap-5 px-2.5 sm:px-3.5"
                  >
                    {item.variant === "badge" ? (
                      <span className="bg-[var(--bg-ink)] text-[var(--accent)] px-2.5 py-0.5 font-mono text-[11px] sm:text-xs font-bold tracking-[0.12em]">
                        {item.text}
                      </span>
                    ) : item.variant === "meta" ? (
                      <span className="font-mono text-[11px] sm:text-xs font-semibold tracking-[0.14em] text-[#080B11]/75">
                        {item.text}
                      </span>
                    ) : (
                      <span className="font-display text-xs sm:text-sm font-bold tracking-[-0.01em] text-[var(--ink-primary)]">
                        {item.text}
                      </span>
                    )}

                    {item.sep === "diamond" ? (
                      <span className="h-[5px] w-[5px] rotate-45 bg-[var(--ink-primary)] shrink-0" />
                    ) : (
                      <span className="font-mono text-xs text-[#080B11]/45 shrink-0">
                        /
                      </span>
                    )}
                  </span>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
