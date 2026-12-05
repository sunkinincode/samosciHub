"use client";

import React, { useCallback, useRef } from "react";
import {
  ArrowDown,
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

function renderMissionIcon(iconName: string, isPrimary: boolean) {
  const colorClass = isPrimary ? "text-[#080B11]" : "text-[#FFE600]";
  switch (iconName) {
    case "sparkles":
      return <Sparkles className={`h-5 w-5 ${colorClass}`} />;
    case "shield":
      return <Shield className={`h-5 w-5 ${colorClass}`} />;
    case "atom":
      return <Atom className={`h-5 w-5 ${colorClass}`} />;
    case "megaphone":
      return <Megaphone className={`h-5 w-5 ${colorClass}`} />;
    default:
      return <Compass className={`h-5 w-5 ${colorClass}`} />;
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
      className="fixed inset-0 z-50 bg-[#080B11] flex items-center justify-center overflow-hidden animate-intro-overlay"
    >
      <div className="relative flex flex-col items-center justify-center px-6">
        <img
          src="/assets/logo-notext-white.svg"
          alt="SAMO SCI 69"
          className="w-60 sm:w-80 md:w-[420px] h-auto object-contain animate-logo-zoom select-none"
        />
        <span className="mt-6 h-[1px] w-40 sm:w-56 bg-[#FFE600] origin-center animate-intro-hairline" />
      </div>

      <button
        type="button"
        onClick={onSkip}
        className="group absolute bottom-6 right-6 border border-white/20 bg-[#0D131F] px-3.5 py-2 font-mono text-xs text-slate-300 hover:border-[#FFE600] hover:text-[#FFE600] active:scale-[0.98] transition-all duration-200"
      >
        ข้ามอินโทร{" "}
        <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">
          →
        </span>
      </button>
    </div>
  );
}

interface CoverStats {
  servicesCount: number;
  committeeCount: number;
  subcommitteeCount: number;
}

interface CoverSlideProps {
  config: SiteConfig;
  isActive: boolean;
  introDone: boolean;
  stats: CoverStats;
  onSelectSection: (href: string) => void;
  onReplayIntro: () => void;
}

export function CoverSlide({
  config,
  isActive,
  introDone,
  stats,
  onSelectSection,
  onReplayIntro,
}: CoverSlideProps) {
  const revealReady = isActive && introDone;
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
    const tx = (-nx * 16).toFixed(1);
    const ty = (-ny * 12).toFixed(1);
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
      aria-label="หน้าปกแนะนำตัว สโมสรนักศึกษาคณะวิทยาศาสตร์"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="min-h-[100dvh] w-full bg-[#F4F4F0] text-[#080B11] flex flex-col md:grid md:grid-cols-12 overflow-x-clip pt-14 md:pt-0"
    >
      {/* Top on Mobile / Left Architectural Column on Desktop (#FFE600) */}
      <aside className="md:col-span-3 shrink-0 bg-[#FFE600] text-[#080B11] px-5 sm:px-8 py-4 md:py-10 flex flex-row md:flex-col justify-between items-center md:items-start border-b md:border-b-0 md:border-r border-black/15">
        <button
          type="button"
          onClick={() => onSelectSection("#top")}
          className="text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#080B11]"
        >
          <img
            src="/assets/logo-text.svg"
            alt="SAMO SCI PSU"
            className="h-8 sm:h-11 lg:h-14 w-auto object-contain"
          />
        </button>

        {/* Live Hub Telemetry + Controls (Desktop) */}
        <div
          className={`hidden md:block space-y-6 w-full transition-[transform,opacity] duration-700 ease-out delay-150 ${
            revealReady
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-4"
          }`}
        >
          <div className="border-t border-black/20 pt-5 space-y-1">
            <p className="font-mono text-2xl font-bold tracking-tight text-[#080B11]">
              01 / 05
            </p>
            <p className="font-mono text-[11px] uppercase tracking-widest text-[#080B11]/80">
              SAMO SCI 69 · PSU HAT YAI
            </p>
          </div>

          {/* Live Telemetry Grid */}
          <div className="grid grid-cols-1 border-t border-l border-black/20 bg-black/[0.04]">
            <button
              type="button"
              onClick={() => onSelectSection("#services")}
              className="flex items-center justify-between border-r border-b border-black/20 px-3 py-2 text-left hover:bg-[#080B11] hover:text-[#FFE600] transition-colors"
            >
              <span className="font-mono text-[11px] uppercase">บริการออนไลน์</span>
              <span className="font-mono text-sm font-bold">{stats.servicesCount}</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectSection("#members")}
              className="flex items-center justify-between border-r border-b border-black/20 px-3 py-2 text-left hover:bg-[#080B11] hover:text-[#FFE600] transition-colors"
            >
              <span className="font-mono text-[11px] uppercase">กรรมการสโมสรฯ</span>
              <span className="font-mono text-sm font-bold">{stats.committeeCount}</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectSection("#members")}
              className="flex items-center justify-between border-r border-b border-black/20 px-3 py-2 text-left hover:bg-[#080B11] hover:text-[#FFE600] transition-colors"
            >
              <span className="font-mono text-[11px] uppercase">อนุกรรมการ</span>
              <span className="font-mono text-sm font-bold">{stats.subcommitteeCount}</span>
            </button>
          </div>

          <div className="border-t border-black/20 pt-4 space-y-3">
            <button
              type="button"
              onClick={() => onSelectSection("#about")}
              className="group inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#080B11] hover:underline underline-offset-4 active:scale-[0.98] transition-transform duration-150"
            >
              <ArrowDown className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-y-0.5" />
              <span>SCROLL TO EXPLORE</span>
            </button>

            <div>
              <button
                type="button"
                onClick={onReplayIntro}
                className="group inline-flex items-center gap-1.5 border border-black/25 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-[#080B11] hover:bg-[#080B11] hover:text-[#FFE600] active:scale-[0.97] transition-all duration-150"
              >
                <RotateCcw className="h-3 w-3 transition-transform duration-300 group-hover:-rotate-90" />
                <span>รีเพลย์อินโทร</span>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Header Controls */}
        <div className="md:hidden flex items-center gap-3">
          <span className="font-mono text-sm font-bold text-[#080B11]">
            01 / 05
          </span>
          <button
            type="button"
            onClick={onReplayIntro}
            className="group inline-flex items-center gap-1.5 border border-black/25 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#080B11] active:scale-[0.97] transition-transform duration-150"
          >
            <RotateCcw className="h-3 w-3 transition-transform duration-300 group-hover:-rotate-90" />
            <span>อินโทร</span>
          </button>
        </div>
      </aside>

      {/* Right Off-White Editorial Canvas */}
      <div className="md:col-span-9 flex-1 min-h-0 bg-[#F4F4F0] flex flex-col justify-between overflow-hidden">
        <div className="px-5 sm:px-10 lg:px-14 py-8 sm:py-12 lg:py-14 flex-1 flex flex-col justify-center gap-6 lg:gap-8 min-h-0">
          <div className="max-w-4xl space-y-3 sm:space-y-4">
            <div className="overflow-hidden">
              <h1
                className={`font-display text-[2rem] sm:text-5xl lg:text-[4rem] font-bold tracking-[-0.03em] text-[#080B11] leading-[1.06] transition-[transform,opacity] duration-700 ease-out delay-75 ${
                  revealReady
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-[105%]"
                }`}
              >
                {config.heroTitle}
              </h1>
            </div>
            <div className="overflow-hidden">
              <p
                className={`text-base sm:text-xl lg:text-2xl font-medium text-[#080B11]/85 transition-[transform,opacity] duration-700 ease-out delay-[150ms] ${
                  revealReady
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-[105%]"
                }`}
              >
                {config.heroSubtitle}
              </p>
            </div>
            <div className="overflow-hidden">
              <p
                className={`max-w-2xl text-sm sm:text-base lg:text-lg text-slate-700 leading-relaxed transition-[transform,opacity] duration-700 ease-out delay-[220ms] ${
                  revealReady
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-[105%]"
                }`}
              >
                {config.heroTagline}
              </p>
            </div>

            {/* Primary Architectural CTAs */}
            <div
              className={`pt-2 flex flex-wrap items-center gap-3 transition-[transform,opacity] duration-700 ease-out delay-[280ms] ${
                revealReady
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-4"
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectSection("#services")}
                className="group inline-flex items-center gap-2 border border-[#080B11] bg-[#080B11] px-4 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-sm font-bold text-[#FFE600] hover:bg-[#FFE600] hover:text-[#080B11] active:scale-[0.98] transition-all duration-150"
              >
                <span>เข้าดูเว็บไซต์บริการ ({stats.servicesCount})</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>

              <button
                type="button"
                onClick={() => onSelectSection("#members")}
                className="inline-flex items-center gap-2 border border-black/25 bg-white px-4 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold text-[#080B11] hover:border-[#080B11] hover:bg-[#FFE600]/25 active:scale-[0.98] transition-all duration-150"
              >
                <span>ทำเนียบสโมสรฯ &amp; อนุกรรมการ</span>
              </button>

              <button
                type="button"
                onClick={() => onSelectSection("#contact")}
                className="inline-flex items-center gap-2 border border-black/20 bg-transparent px-4 py-2.5 sm:py-3 font-mono text-xs font-semibold text-[#080B11] hover:border-[#080B11] hover:bg-white active:scale-[0.98] transition-all duration-150"
              >
                <span>ติดต่อสโมสรฯ</span>
              </button>
            </div>
          </div>

          <div
            className={`relative w-full flex items-end justify-end min-h-0 transition-[transform,opacity] duration-700 ease-out delay-300 ${
              revealReady
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-6"
            }`}
          >
            <div
              ref={blueprintWrapRef}
              className="w-full flex justify-end transition-transform duration-300 ease-out will-change-transform"
            >
              <img
                src="/assets/bsc-blueprint.png"
                alt="ภาพเส้นสายสถาปัตยกรรมอาคารศูนย์วิทยาศาสตร์ คณะวิทยาศาสตร์ ม.อ."
                className="w-full max-w-3xl h-auto max-h-[26vh] sm:max-h-[34vh] lg:max-h-[40vh] object-contain object-right-bottom mix-blend-multiply opacity-90 select-none"
              />
            </div>
          </div>
        </div>

        {/* Flush Bottom Quick-Jump Strip */}
        <div className="px-5 sm:px-10 lg:px-14 py-4 border-t border-black/15 flex flex-wrap items-center justify-between gap-3 bg-[#F4F4F0] shrink-0">
          <button
            type="button"
            onClick={() => onSelectSection("#about")}
            className="group inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#080B11] hover:underline underline-offset-4 active:scale-[0.98] transition-transform duration-150"
          >
            <span>01 // SCROLL FOR MORE</span>
            <ArrowDown className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-y-0.5" />
          </button>

          <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] text-[#080B11]/80">
            <button
              type="button"
              onClick={() => onSelectSection("#about")}
              className="hover:text-[#080B11] hover:underline underline-offset-4"
            >
              02 · เราคือใคร
            </button>
            <button
              type="button"
              onClick={() => onSelectSection("#members")}
              className="hover:text-[#080B11] hover:underline underline-offset-4"
            >
              03 · ทำเนียบสโมสรฯ
            </button>
            <button
              type="button"
              onClick={() => onSelectSection("#services")}
              className="hover:text-[#080B11] hover:underline underline-offset-4"
            >
              04 · บริการ
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

interface WhoWeAreSlideProps {
  config: SiteConfig;
  isActive?: boolean;
}

export function WhoWeAreSlide({ config }: WhoWeAreSlideProps) {
  return (
    <section
      id="about"
      aria-label="เราคือใครและพันธกิจสโมสรนักศึกษา"
      className="w-full bg-[#080B11] text-white py-20 sm:py-24 lg:py-28 px-5 sm:px-10 lg:px-14 border-t border-white/15"
    >
      <div className="mx-auto max-w-[1360px] w-full space-y-14 lg:space-y-16">
        {/* Top Editorial Split: Who We Are + Architectural Blueprint Frame */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center border-b border-white/15 pb-12 lg:pb-16">
          <ScrollReveal className="lg:col-span-7 space-y-4 sm:space-y-5">
            <p className="font-mono text-xs tracking-widest text-[#FFE600] uppercase">
              02 / 05 · WHO WE ARE
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.03em] text-white leading-[1.1]">
              {config.whoWeAreTitle}
            </h2>
            <p className="text-lg sm:text-2xl font-medium text-[#FFE600] leading-snug">
              {config.whoWeAreSubtitle}
            </p>
            <p className="text-sm sm:text-base lg:text-lg text-slate-300 leading-relaxed select-text">
              {config.whoWeAreDescription}
            </p>
          </ScrollReveal>

          <ScrollReveal delayMs={120} className="lg:col-span-5">
            <div className="border border-white/15 bg-[#0D131F] p-4 sm:p-6 space-y-3">
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[11px] text-slate-400">
                <span>FACULTY OF SCIENCE · PSU</span>
                <span className="text-[#FFE600]">BLUEPRINT // 69</span>
              </div>
              <div className="overflow-hidden bg-[#080B11] border border-white/10 p-3">
                <img
                  src="/assets/plaza-blueprint.png"
                  alt="แบบสถาปัตยกรรมลานคณะวิทยาศาสตร์ มหาวิทยาลัยสงขลานครินทร์"
                  className="w-full h-auto max-h-60 sm:max-h-72 object-contain invert opacity-85 select-none"
                />
              </div>
            </div>
          </ScrollReveal>
        </div>

        {/* Bottom Core Missions Bento Grid (What We Do) */}
        <div id="what-we-do" className="space-y-6 sm:space-y-8">
          <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div className="max-w-2xl">
              <h3 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[-0.025em] text-white">
                {config.whatWeDoTitle}
              </h3>
              <p className="mt-1.5 text-sm sm:text-base text-slate-300">
                {config.whatWeDoSubtitle}
              </p>
            </div>
            <span className="font-mono text-xs text-slate-400">
              CORE MISSIONS · 04 PILLARS
            </span>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-white/15">
            {config.whatWeDoItems.map((item, idx) => {
              const isPrimary = idx === 0;
              return (
                <ScrollReveal
                  key={item.id}
                  delayMs={idx * 70}
                  className="border-r border-b border-white/15"
                >
                  <div
                    className={`group relative h-full flex flex-col justify-between p-5 sm:p-6 transition-[transform,background-color] duration-200 ease-out hover:-translate-y-1 ${
                      isPrimary
                        ? "bg-[#FFE600] text-[#080B11]"
                        : "bg-[#0D131F] text-white hover:bg-[#111A2B]"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute top-0 inset-x-0 h-[2px] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out ${
                        isPrimary ? "bg-[#080B11]" : "bg-[#FFE600]"
                      }`}
                    />
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div
                          className={`flex h-10 w-10 items-center justify-center border transition-transform duration-200 group-hover:scale-105 ${
                            isPrimary
                              ? "border-[#080B11]/25 bg-[#080B11]/10"
                              : "border-white/15 bg-[#080B11]"
                          }`}
                        >
                          {renderMissionIcon(item.icon, isPrimary)}
                        </div>

                        <div
                          className={`flex h-8 w-8 items-center justify-center ${
                            isPrimary
                              ? "bg-[#080B11] text-[#FFE600]"
                              : "bg-[#FFE600] text-[#080B11]"
                          }`}
                        >
                          <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </div>
                      </div>

                      <h4
                        className={`mt-5 text-base sm:text-lg font-bold leading-snug ${
                          isPrimary ? "text-[#080B11]" : "text-white"
                        }`}
                      >
                        {item.title}
                      </h4>

                      <p
                        className={`mt-2.5 text-xs sm:text-sm leading-relaxed ${
                          isPrimary ? "text-[#080B11]/85" : "text-slate-300"
                        }`}
                      >
                        {item.description}
                      </p>
                    </div>

                    <p
                      className={`mt-5 pt-3 border-t font-mono text-[11px] truncate ${
                        isPrimary
                          ? "border-[#080B11]/20 text-[#080B11]/80"
                          : "border-white/10 text-slate-400"
                      }`}
                    >
                      {item.badge}
                    </p>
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
