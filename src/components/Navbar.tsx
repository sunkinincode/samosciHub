"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";

export interface EditorialNavItem {
  id: string;
  href: string;
  label: string;
}

interface ChapterTick {
  id: string;
  indexLabel: string;
  label: string;
  pct: number;
}

export const NAV_ITEMS: EditorialNavItem[] = [
  { id: "top", href: "#top", label: "หน้าแรก" },
  { id: "about", href: "#about", label: "เราคือใคร" },
  { id: "members", href: "#members", label: "ทำเนียบสโมสรฯ" },
  { id: "services", href: "#services", label: "เว็บไซต์บริการ" },
  { id: "contact", href: "#contact", label: "ช่องทางติดต่อ" },
];

const FALLBACK_CHAPTER_TICKS: ChapterTick[] = NAV_ITEMS.map((item, idx) => ({
  id: item.id,
  indexLabel: String(idx + 1).padStart(2, "0"),
  label: item.label,
  pct: NAV_ITEMS.length > 1 ? (idx / (NAV_ITEMS.length - 1)) * 100 : 0,
}));

interface NavbarProps {
  activeSectionId: string;
  scrollProgress: number;
  onNavigate: (href: string) => void;
}

export function Navbar({
  activeSectionId,
  scrollProgress,
  onNavigate,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const railRef = useRef<HTMLDivElement | null>(null);
  const [chapterTicks, setChapterTicks] = useState<ChapterTick[]>(
    FALLBACK_CHAPTER_TICKS
  );
  const [hoverPct, setHoverPct] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  // Measure real section scroll offsets for accurate 5-chapter tick marks
  useEffect(() => {
    const measureTicks = () => {
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      if (maxScroll <= 0) {
        setChapterTicks((prev) => {
          const changed = prev.some(
            (t, i) => Math.abs(t.pct - FALLBACK_CHAPTER_TICKS[i].pct) > 0.05
          );
          return changed ? FALLBACK_CHAPTER_TICKS : prev;
        });
        return;
      }

      const nextTicks: ChapterTick[] = NAV_ITEMS.map((item, idx) => {
        const indexLabel = String(idx + 1).padStart(2, "0");
        if (item.id === "top") {
          return { id: item.id, indexLabel, label: item.label, pct: 0 };
        }
        const el = document.getElementById(item.id);
        if (!el) {
          return FALLBACK_CHAPTER_TICKS[idx];
        }
        const top = el.getBoundingClientRect().top + window.scrollY - 64;
        const pct = Math.max(0, Math.min(100, (top / maxScroll) * 100));
        return {
          id: item.id,
          indexLabel,
          label: item.label,
          pct: Math.round(pct * 100) / 100,
        };
      });

      setChapterTicks((prev) => {
        const changed = nextTicks.some(
          (t, i) => !prev[i] || Math.abs(t.pct - prev[i].pct) > 0.05
        );
        return changed ? nextTicks : prev;
      });
    };

    measureTicks();
    window.addEventListener("resize", measureTicks, { passive: true });

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(measureTicks);
      observer.observe(document.body);
    }

    return () => {
      window.removeEventListener("resize", measureTicks);
      observer?.disconnect();
    };
  }, []);

  const clampedProgress = Math.max(0, Math.min(100, scrollProgress));
  const isScrolled = clampedProgress > 1;
  const isDarkSection =
    activeSectionId === "about" || activeSectionId === "services";

  const getChapterAtPct = useCallback(
    (pct: number): ChapterTick => {
      let current = chapterTicks[0];
      for (const tick of chapterTicks) {
        if (tick.pct <= pct + 0.5) {
          current = tick;
        }
      }
      return current;
    },
    [chapterTicks]
  );

  const scrollToPct = useCallback((pct: number, smooth: boolean) => {
    const clamped = Math.max(0, Math.min(100, pct));
    const maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    window.scrollTo({
      top: (clamped / 100) * maxScroll,
      behavior: smooth && !prefersReduced ? "smooth" : "auto",
    });
  }, []);

  const getPctFromClientX = useCallback((clientX: number) => {
    const rect = railRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return 0;
    const raw = ((clientX - rect.left) / rect.width) * 100;
    return Math.max(0, Math.min(100, raw));
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    const pct = getPctFromClientX(e.clientX);
    setHoverPct(pct);
    scrollToPct(pct, false);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const pct = getPctFromClientX(e.clientX);
    setHoverPct(pct);
    if (isDragging) {
      scrollToPct(pct, false);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
  };

  const handlePointerLeave = () => {
    if (!isDragging) {
      setHoverPct(null);
    }
  };

  const handleRailKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    switch (e.key) {
      case "ArrowRight":
      case "ArrowDown":
        e.preventDefault();
        scrollToPct(clampedProgress + 5, true);
        break;
      case "ArrowLeft":
      case "ArrowUp":
        e.preventDefault();
        scrollToPct(clampedProgress - 5, true);
        break;
      case "Home":
        e.preventDefault();
        scrollToPct(0, true);
        break;
      case "End":
        e.preventDefault();
        scrollToPct(100, true);
        break;
    }
  };

  const displayPct =
    isDragging && hoverPct !== null ? hoverPct : clampedProgress;
  const isRailActive = hoverPct !== null || isDragging;
  const activeChapter = getChapterAtPct(displayPct);
  const hoverChapter =
    hoverPct !== null ? getChapterAtPct(hoverPct) : activeChapter;

  const centerItems = NAV_ITEMS.filter(
    (item) => item.id !== "top" && item.id !== "contact"
  );
  const isContactActive = activeSectionId === "contact";

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(href);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 border-b backdrop-blur-md transition-[background-color,border-color,color,box-shadow] duration-300 ${
        isDarkSection
          ? `border-[var(--border-dark)] bg-[var(--bg-ink)]/95 text-[var(--ink-on-dark)] ${
              isScrolled ? "shadow-[0_8px_28px_rgba(0,0,0,0.4)]" : ""
            }`
          : `border-[var(--border-light)] bg-[var(--bg-paper)]/95 text-[var(--ink-primary)] ${
              isScrolled ? "shadow-[0_4px_20px_rgba(8,11,17,0.06)]" : ""
            }`
      }`}
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="flex h-16 items-center justify-between md:grid md:grid-cols-[auto_1fr_auto] md:gap-6">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => handleNavClick(e, "#top")}
            className="flex items-center shrink-0 hover:opacity-80 transition-opacity duration-150"
          >
            <img
              src={
                isDarkSection
                  ? "/assets/logo-text-white.svg"
                  : "/assets/logo-text.svg"
              }
              alt="สโมสรนักศึกษาคณะวิทยาศาสตร์ ม.อ."
              className="h-9 sm:h-10 w-auto object-contain"
            />
          </a>

          {/* Zone 2: Centered Chapter Navigation */}
          <nav
            aria-label="เมนูหลัก"
            className="hidden md:flex items-center justify-center gap-8 lg:gap-11"
          >
            {centerItems.map((item) => {
              const isActive = item.id === activeSectionId;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className={`group relative py-2 font-display text-sm transition-colors duration-150 ${
                    isDarkSection
                      ? isActive
                        ? "font-semibold text-[var(--accent)]"
                        : "font-medium text-slate-300 hover:text-white"
                      : isActive
                        ? "font-semibold text-[var(--ink-primary)]"
                        : "font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left transition-transform duration-200 ease-out ${
                      isDarkSection
                        ? "bg-[var(--accent)]"
                        : "bg-[var(--ink-primary)]"
                    } ${
                      isActive
                        ? "scale-x-100"
                        : "scale-x-0 group-hover:scale-x-100"
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Primary Contact Action (Desktop) & Drawer Toggle (Mobile) */}
          <div className="flex items-center justify-end">
            <a
              href="#contact"
              aria-current={isContactActive ? "page" : undefined}
              onClick={(e) => handleNavClick(e, "#contact")}
              className={`group hidden md:inline-flex items-center gap-1.5 px-4 py-2 font-display text-xs sm:text-sm font-semibold active:scale-[0.98] transition-[transform,background-color,color,border-color] duration-150 ${
                isDarkSection
                  ? "bg-[var(--accent)] text-[var(--ink-primary)] hover:bg-white"
                  : isContactActive
                    ? "bg-[var(--accent)] text-[var(--ink-primary)] border border-[var(--ink-primary)]"
                    : "bg-[var(--bg-ink)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--ink-primary)]"
              }`}
            >
              <span>ติดต่อสโมสรฯ</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "ปิดเมนู" : "เปิดเมนู"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              className={`md:hidden inline-flex h-11 w-11 items-center justify-center border active:scale-95 transition-[transform,border-color,background-color] duration-150 ${
                isDarkSection
                  ? "border-[var(--border-dark)] bg-[var(--bg-surface)] text-white hover:border-[var(--accent)]"
                  : "border-[var(--border-light)] bg-[var(--bg-card)] text-[var(--ink-primary)] hover:border-[var(--ink-primary)]"
              }`}
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Architectural Scrubber Rail */}
      <div
        ref={railRef}
        role="slider"
        tabIndex={0}
        aria-label="แถบความคืบหน้าการอ่านหน้าเว็บ"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(displayPct)}
        aria-valuetext={`${Math.round(displayPct)}% — ${activeChapter.label}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        onKeyDown={handleRailKeyDown}
        className="relative w-full h-[3px] select-none touch-none"
      >
        {/* Expanded invisible hit-zone for effortless scrubbing */}
        <div
          aria-hidden="true"
          className="absolute -top-2 -bottom-2.5 inset-x-0 cursor-ew-resize"
        />

        {/* Visual Track */}
        <div
          className={`relative w-full transition-[height,background-color] duration-150 ${
            isRailActive ? "h-[5px]" : "h-[3px]"
          } ${isDarkSection ? "bg-white/15" : "bg-[var(--bg-ink)]/15"}`}
        >
          {/* Active GPU Fill Bar */}
          <div
            className={`h-full w-full origin-left bg-[var(--accent)] ${
              isDragging
                ? "transition-none"
                : "transition-transform duration-75"
            } ${
              isDarkSection
                ? ""
                : "shadow-[inset_0_-1px_0_rgba(8,11,17,0.35)]"
            }`}
            style={{
              transform: `scaleX(${(displayPct / 100).toFixed(4)})`,
            }}
          />

          {/* 5-Chapter Calibration Tick Marks */}
          {chapterTicks
            .filter((tick) => tick.pct > 0 && tick.pct < 99.5)
            .map((tick) => {
              const isPassed = displayPct >= tick.pct - 0.5;
              return (
                <span
                  key={tick.id}
                  aria-hidden="true"
                  style={{ left: `${tick.pct}%` }}
                  className={`pointer-events-none absolute -top-[2px] h-[7px] w-[1px] transition-colors duration-150 ${
                    isPassed
                      ? isDarkSection
                        ? "bg-[var(--accent)]"
                        : "bg-[var(--bg-ink)]"
                      : isDarkSection
                        ? "bg-white/35"
                        : "bg-black/25"
                  }`}
                />
              );
            })}

          {/* Ghost Hover Crosshair */}
          {hoverPct !== null && !isDragging && (
            <span
              aria-hidden="true"
              style={{ left: `${hoverPct}%` }}
              className={`pointer-events-none absolute -top-[3px] h-[9px] w-[1px] ${
                isDarkSection ? "bg-white/80" : "bg-[var(--bg-ink)]/70"
              }`}
            />
          )}

          {/* Sharp #FFE600 Square Scan Head */}
          <span
            aria-hidden="true"
            style={{
              left: `clamp(4px, ${displayPct}%, calc(100% - 4px))`,
            }}
            className={`pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-none bg-[var(--accent)] border border-[var(--ink-primary)] transition-[width,height] duration-150 ${
              isRailActive ? "h-[9px] w-[9px]" : "h-[7px] w-[7px]"
            } ${
              isDarkSection ? "shadow-[0_0_8px_rgba(255,230,0,0.6)]" : ""
            }`}
          />
        </div>

        {/* Clamped Floating Hover / Scrub Tooltip */}
        {hoverPct !== null && !mobileOpen && (
          <div
            aria-hidden="true"
            style={{
              left: `clamp(76px, ${hoverPct}%, calc(100% - 76px))`,
            }}
            className="pointer-events-none absolute top-full mt-2.5 z-50 -translate-x-1/2"
          >
            <div className="flex items-center gap-2 whitespace-nowrap border border-white/15 bg-[var(--bg-ink)] px-2.5 py-1 text-white shadow-[0_8px_24px_rgba(0,0,0,0.35)]">
              <span className="font-mono text-[10px] font-bold text-[var(--accent)]">
                {hoverChapter.indexLabel}
              </span>
              <span className="font-display text-xs font-medium text-white">
                {hoverChapter.label}
              </span>
              <span className="text-white/35">·</span>
              <span className="font-mono text-[10px] font-semibold tabular-nums text-[var(--accent)]">
                {Math.round(hoverPct)}%
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className={`md:hidden border-t ${
            isDarkSection
              ? "border-[var(--border-dark)] bg-[var(--bg-ink)]"
              : "border-[var(--border-light)] bg-[var(--bg-card)]"
          }`}
        >
          <div className="px-5 py-4 space-y-1.5">
            {NAV_ITEMS.filter((item) => item.id !== "contact").map((item) => {
              const isActive = item.id === activeSectionId;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "location" : undefined}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className={`flex items-center justify-between px-3 py-2.5 font-display text-sm transition-colors duration-150 ${
                    isActive
                      ? "bg-[var(--accent)] text-[var(--ink-primary)] font-semibold"
                      : isDarkSection
                        ? "text-slate-200 hover:bg-[var(--bg-surface)]"
                        : "text-[var(--ink-primary)] hover:bg-[var(--bg-paper)]"
                  }`}
                >
                  <span>{item.label}</span>
                </a>
              );
            })}

            <div
              className={`pt-2 border-t ${
                isDarkSection
                  ? "border-[var(--border-dark)]"
                  : "border-[var(--border-light)]"
              }`}
            >
              <a
                href="#contact"
                aria-current={isContactActive ? "location" : undefined}
                onClick={(e) => handleNavClick(e, "#contact")}
                className="flex items-center justify-between bg-[var(--accent)] px-3 py-2.5 font-display text-sm font-semibold text-[var(--ink-primary)]"
              >
                <span>ติดต่อสโมสรฯ</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
