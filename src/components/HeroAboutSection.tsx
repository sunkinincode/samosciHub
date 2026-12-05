"use client";

import React, { useCallback, useRef } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Atom,
  Compass,
  Megaphone,
  RotateCcw,
  Shield,
  Sparkles,
} from "lucide-react";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SiteConfig } from "@/types/hub";

function renderMissionIcon(iconName: string) {
  const cls = "h-5 w-5 text-[var(--ink-primary)]";
  switch (iconName) {
    case "sparkles":
      return <Sparkles className={cls} />;
    case "shield":
      return <Shield className={cls} />;
    case "atom":
      return <Atom className={cls} />;
    case "megaphone":
      return <Megaphone className={cls} />;
    default:
      return <Compass className={cls} />;
  }
}

interface IntroOverlayProps {
  runKey: number;
  onSkip: () => void;
}

export function IntroOverlay({ runKey, onSkip }: IntroOverlayProps) {
  return (
    <div
      key={runKey}
      aria-hidden="true"
      className="fixed inset-0 z-50 bg-[var(--bg-ink)] flex items-center justify-center overflow-hidden animate-intro-overlay"
    >
      <div className="relative flex flex-col items-center justify-center px-6">
        <img
          src="/assets/logo-notext-white.svg"
          alt="SAMO SCI 69"
          className="w-60 sm:w-80 md:w-[420px] h-auto object-contain animate-logo-zoom select-none"
        />
        <span className="mt-6 h-[1px] w-40 sm:w-56 bg-[var(--accent)] origin-center animate-intro-hairline" />
      </div>

      <button
        type="button"
        onClick={onSkip}
        className="group absolute bottom-6 right-6 inline-flex items-center gap-2 border border-white/20 bg-[var(--bg-surface)] px-3.5 py-2 font-display text-xs text-[var(--ink-on-dark-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.98] transition-[transform,color,border-color] duration-200"
      >
        <span>ข้ามอินโทร</span>
        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
      </button>
    </div>
  );
}

interface CoverSlideProps {
  config: SiteConfig;
  introDone: boolean;
  onSelectSection: (href: string) => void;
  onReplayIntro: () => void;
}

export function CoverSlide({
  config,
  introDone,
  onSelectSection,
  onReplayIntro,
}: CoverSlideProps) {
  const blueprintWrapRef = useRef<HTMLDivElement | null>(null);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const target = blueprintWrapRef.current;
    if (!target) return;
    if (
      !window.matchMedia("(pointer: fine)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    const tx = (-nx * 14).toFixed(1);
    const ty = (-ny * 10).toFixed(1);
    target.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
  }, []);

  const handleMouseLeave = useCallback(() => {
    const target = blueprintWrapRef.current;
    if (!target) return;
    target.style.transform = "translate3d(0px, 0px, 0)";
  }, []);

  return (
    <section
      id="top"
      aria-label="หน้าแรก สโมสรนักศึกษาคณะวิทยาศาสตร์"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="min-h-[100dvh] w-full bg-[var(--bg-paper)] text-[var(--ink-primary)] flex flex-col justify-between pt-20 sm:pt-24 pb-8"
    >
      <div className="mx-auto max-w-[1280px] w-full px-5 sm:px-8 lg:px-12 my-auto py-6 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] gap-10 lg:gap-14 items-center">
          <div className="space-y-5 sm:space-y-6 min-w-0">
            <h1
              className={`font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-bold tracking-[-0.03em] leading-[1.12] text-[var(--ink-primary)] transition-[transform,opacity] duration-700 ease-out ${
                introDone
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-4"
              }`}
            >
              {config.heroTitle}
            </h1>

            <p
              className={`max-w-[54ch] text-base sm:text-lg lg:text-xl text-[var(--ink-secondary)] leading-relaxed transition-[transform,opacity] duration-700 ease-out delay-100 ${
                introDone
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-4"
              }`}
            >
              {config.heroTagline}
            </p>

            <div
              className={`pt-2 flex flex-wrap items-center gap-3 transition-[transform,opacity] duration-700 ease-out delay-150 ${
                introDone
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-4"
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectSection("#services")}
                className="group inline-flex items-center gap-2 bg-[var(--accent)] px-5 py-3 font-display text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--ink-primary)] hover:text-[var(--accent)] active:scale-[0.98] transition-[transform,background-color,color] duration-150"
              >
                <span>เข้าดูเว็บไซต์บริการ</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>

              <button
                type="button"
                onClick={() => onSelectSection("#contact")}
                className="inline-flex items-center gap-2 border border-[var(--ink-primary)]/25 bg-[var(--bg-card)] px-5 py-3 font-display text-sm font-medium text-[var(--ink-primary)] hover:border-[var(--ink-primary)] active:scale-[0.98] transition-[transform,border-color] duration-150"
              >
                <span>ติดต่อสโมสรฯ</span>
              </button>

              <button
                type="button"
                onClick={onReplayIntro}
                className="group inline-flex items-center gap-1.5 px-2.5 py-2 font-display text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors duration-150"
              >
                <RotateCcw className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-rotate-90" />
                <span>รีเพลย์อินโทร</span>
              </button>
            </div>
          </div>

          <div
            className={`min-w-0 flex items-center justify-center lg:justify-end transition-[transform,opacity] duration-700 ease-out delay-200 ${
              introDone
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-5"
            }`}
          >
            <div
              ref={blueprintWrapRef}
              className="w-full flex justify-center lg:justify-end transition-transform duration-300 ease-out will-change-transform"
            >
              <img
                src="/assets/bsc-blueprint.png"
                alt="ภาพเส้นสายสถาปัตยกรรมอาคารศูนย์วิทยาศาสตร์ คณะวิทยาศาสตร์ ม.อ."
                className="w-full max-w-xl h-auto max-h-[34vh] sm:max-h-[44vh] lg:max-h-[54vh] object-contain mix-blend-multiply opacity-90 select-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Editorial Footnote */}
      <div className="mx-auto max-w-[1280px] w-full px-5 sm:px-8 lg:px-12 pt-5 border-t border-[var(--border-light)] flex flex-wrap items-center justify-between gap-4">
        <p className="font-display text-xs sm:text-sm text-[var(--ink-secondary)]">
          {config.heroSubtitle}
        </p>

        <button
          type="button"
          onClick={() => onSelectSection("#about")}
          className="group inline-flex items-center gap-2 font-display text-xs sm:text-sm font-medium text-[var(--ink-primary)] hover:underline underline-offset-4 active:scale-[0.98] transition-transform duration-150"
        >
          <span>เลื่อนลงเพื่อดูเพิ่มเติม</span>
          <ArrowDown className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-y-0.5" />
        </button>
      </div>
    </section>
  );
}

interface WhoWeAreSlideProps {
  config: SiteConfig;
}

export function WhoWeAreSlide({ config }: WhoWeAreSlideProps) {
  return (
    <section
      id="about"
      aria-label="เราคือใครและพันธกิจสโมสรนักศึกษา"
      className="w-full bg-[var(--bg-card)] text-[var(--ink-primary)] py-20 sm:py-28 border-t border-[var(--border-light)]"
    >
      <div className="mx-auto max-w-[1280px] w-full px-5 sm:px-8 lg:px-12 space-y-16 sm:space-y-20">
        {/* Top Editorial Split: Who We Are + Unboxed Blueprint */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-10 lg:gap-16 items-center">
          <ScrollReveal className="space-y-4 min-w-0">
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-[-0.025em] text-[var(--ink-primary)] leading-[1.15]">
              {config.whoWeAreTitle}
            </h2>
            <p className="font-display text-lg sm:text-xl font-medium text-[var(--ink-primary)]/85 leading-snug">
              {config.whoWeAreSubtitle}
            </p>
            <p className="max-w-[60ch] text-base sm:text-[17px] text-[var(--ink-secondary)] leading-[1.75] select-text">
              {config.whoWeAreDescription}
            </p>
          </ScrollReveal>

          <ScrollReveal delayMs={100} className="min-w-0 flex justify-center lg:justify-end">
            <img
              src="/assets/plaza-blueprint.png"
              alt="แบบสถาปัตยกรรมลานคณะวิทยาศาสตร์ มหาวิทยาลัยสงขลานครินทร์"
              className="w-full max-w-lg h-auto max-h-72 sm:max-h-80 object-contain mix-blend-multiply opacity-85 select-none"
            />
          </ScrollReveal>
        </div>

        {/* Bottom Architectural Editorial List (What We Do) */}
        <div
          id="what-we-do"
          className="pt-14 sm:pt-16 border-t border-[var(--border-light)] space-y-10"
        >
          <ScrollReveal className="max-w-2xl space-y-2">
            <h3 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[-0.025em] text-[var(--ink-primary)]">
              {config.whatWeDoTitle}
            </h3>
            <p className="text-base text-[var(--ink-secondary)]">
              {config.whatWeDoSubtitle}
            </p>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12">
            {config.whatWeDoItems.map((item, idx) => {
              const isPrimary = idx === 0;
              return (
                <ScrollReveal
                  key={item.id}
                  delayMs={idx * 60}
                  className="border-t border-[var(--border-light)] py-6 sm:py-7"
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center ${
                        isPrimary
                          ? "bg-[var(--accent)]"
                          : "border border-[var(--border-light)] bg-[var(--bg-paper)]"
                      }`}
                    >
                      {renderMissionIcon(item.icon)}
                    </div>

                    <div className="min-w-0 space-y-1.5">
                      <h4 className="font-display text-lg font-semibold text-[var(--ink-primary)] leading-snug">
                        {item.title}
                      </h4>
                      <p className="text-sm sm:text-[15px] text-[var(--ink-secondary)] leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
