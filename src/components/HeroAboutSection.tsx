"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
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
import { CadDrawFrame, CadSectionRule } from "@/components/CadPrimitives";
import {
  PLAZA_LANDMARKS,
  PlazaBlueprintMap,
} from "@/components/PlazaBlueprintMap";
import { ScienceConstellation } from "@/components/ScienceConstellation";
import { AnimatedCounter, ScrollReveal } from "@/components/ScrollReveal";
import { SiteConfig } from "@/types/hub";

const BscBuilding3D = dynamic(
  () => import("@/components/BscBuilding3D").then((m) => m.BscBuilding3D),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[350px] sm:h-[430px] lg:h-[520px] flex items-center justify-center lg:justify-end">
        <img
          src="/assets/bsc-blueprint.png"
          alt="ภาพเส้นสายสถาปัตยกรรมอาคารศูนย์วิทยาศาสตร์ คณะวิทยาศาสตร์ ม.อ."
          className="w-full max-w-xl h-auto max-h-[34vh] sm:max-h-[44vh] lg:max-h-[54vh] object-contain mix-blend-multiply opacity-90 select-none"
        />
      </div>
    ),
  }
);

function renderMissionIcon(iconName: string, isPrimary: boolean) {
  const colorClass = isPrimary
    ? "text-[var(--ink-primary)]"
    : "text-[var(--accent)]";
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

const PSU_MOTTO =
  "ขอให้ถือประโยชน์ส่วนตนเป็นที่สอง ประโยชน์ของเพื่อนมนุษย์เป็นกิจที่หนึ่ง ลาภทรัพย์และเกียรติยศจะตกมาแก่ท่านเอง ถ้าท่านทรงธรรมะแห่งวิชาชีพย์ไว้ให้บริสุทธิ์";

interface IntroOverlayProps {
  runKey: number;
  onSkip: () => void;
}

export function IntroOverlay({ runKey, onSkip }: IntroOverlayProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onSkip();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onSkip]);

  return (
    <div
      key={runKey}
      role="dialog"
      aria-modal="true"
      aria-label="อินโทรเปิดตัว SAMO SCI 69"
      className="fixed inset-0 z-50 bg-[var(--bg-ink)] bg-architectural-grid-dark flex items-center justify-center overflow-hidden animate-intro-overlay"
    >
      {/* CAD Center Crosshairs */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 h-[1px] -translate-y-1/2 bg-[#FFE600]/12"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 w-[1px] -translate-x-1/2 bg-[#FFE600]/12"
      />

      {/* Horizontal CAD Laser Sweep */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="h-full w-full animate-cad-intro-scan">
          <div className="h-20 w-full border-t border-[#FFE600]/75 bg-gradient-to-b from-[#FFE600]/18 to-transparent" />
        </div>
      </div>

      <div
        aria-hidden="true"
        className="relative flex flex-col items-center justify-center px-8 py-8 sm:px-12 sm:py-10"
      >
        {/* 4 SVG Drafting Corner Brackets drawing inward */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <path
            d="M 1 16 L 1 1 L 16 1"
            fill="none"
            stroke="#FFE600"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
            pathLength={100}
            className="animate-cad-bracket-draw"
          />
          <path
            d="M 84 1 L 99 1 L 99 16"
            fill="none"
            stroke="#FFE600"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
            pathLength={100}
            className="animate-cad-bracket-draw"
          />
          <path
            d="M 1 84 L 1 99 L 16 99"
            fill="none"
            stroke="#FFE600"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
            pathLength={100}
            className="animate-cad-bracket-draw"
          />
          <path
            d="M 84 99 L 99 99 L 99 84"
            fill="none"
            stroke="#FFE600"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
            pathLength={100}
            className="animate-cad-bracket-draw"
          />
        </svg>

        <img
          src="/assets/logo-notext-white.svg"
          alt=""
          className="w-60 sm:w-80 md:w-[420px] h-auto object-contain animate-logo-zoom select-none"
        />
        <span className="mt-6 h-[1px] w-40 sm:w-56 bg-[var(--accent)] origin-center animate-intro-hairline" />
        <span className="mt-2.5 font-mono text-[10px] sm:text-[11px] font-semibold tracking-[0.2em] text-[#FFE600]/80">
          SAMO SCI // 69 · PSU HAT YAI
        </span>
      </div>

      <button
        type="button"
        onClick={onSkip}
        className="group absolute bottom-6 right-6 inline-flex min-h-[44px] items-center gap-2 border border-white/20 bg-[var(--bg-surface)] px-4 py-2.5 font-display text-xs text-[var(--ink-on-dark-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.98] transition-[transform,color,border-color] duration-200"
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
  const coordsRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (
      !window.matchMedia("(pointer: fine)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      const el = coordsRef.current;
      if (!el) return;
      el.textContent = `X ${String(Math.round(e.clientX)).padStart(4, "0")} · Y ${String(Math.round(e.clientY)).padStart(4, "0")}`;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  return (
    <section
      id="top"
      aria-label="หน้าแรก สโมสรนักศึกษาคณะวิทยาศาสตร์"
      className="min-h-[100dvh] w-full bg-[var(--bg-paper)] bg-architectural-grid text-[var(--ink-primary)] flex flex-col justify-between pt-20 sm:pt-24 pb-8"
    >
      <div className="mx-auto max-w-[1280px] w-full px-5 sm:px-8 lg:px-12 my-auto py-6 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] gap-10 lg:gap-14 items-center">
          <div className="space-y-5 sm:space-y-6 min-w-0">
            <span
              aria-hidden="true"
              className={`block h-[3px] w-16 bg-[var(--accent)] origin-left transition-transform duration-700 ease-out ${
                introDone ? "scale-x-100" : "scale-x-0"
              }`}
            />

            <div className="overflow-hidden">
              <h1
                className={`font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-bold tracking-[-0.03em] leading-[1.12] text-[var(--ink-primary)] transition-[transform,opacity] duration-700 ease-out delay-75 ${
                  introDone
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-[105%]"
                }`}
              >
                {config.heroTitle}
              </h1>
            </div>

            <p
              className={`max-w-[54ch] text-base sm:text-lg lg:text-xl text-[var(--ink-secondary)] leading-relaxed transition-[transform,opacity] duration-700 ease-out delay-150 ${
                introDone
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-4"
              }`}
            >
              {config.heroTagline}
            </p>

            <div
              className={`pt-2 flex flex-wrap items-center gap-3 transition-[transform,opacity] duration-700 ease-out delay-200 ${
                introDone
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-4"
              }`}
            >
              <button
                type="button"
                data-magnetic="true"
                onClick={() => onSelectSection("#services")}
                className="group relative inline-flex items-stretch border border-[var(--bg-ink)] bg-[var(--bg-ink)] text-white hover:bg-[var(--accent)] hover:text-[var(--ink-primary)] active:scale-[0.98] transition-[transform,background-color,color] duration-150 overflow-hidden"
              >
                <span className="inline-flex items-center gap-2.5 pl-4 pr-3.5 py-3 font-display text-sm font-semibold">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 bg-[var(--accent)] group-hover:bg-[var(--bg-ink)] transition-colors duration-150 shrink-0"
                  />
                  <span>เข้าดูเว็บไซต์บริการ</span>
                </span>
                <span className="relative inline-flex items-center justify-center border-l border-dashed border-white/30 group-hover:border-[#080B11]/30 px-3 py-3 text-[var(--accent)] group-hover:text-[var(--ink-primary)] transition-colors duration-150">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-1 -left-1 h-2 w-2 rounded-full bg-[var(--bg-paper)]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-1 -left-1 h-2 w-2 rounded-full bg-[var(--bg-paper)]"
                  />
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </button>

              <button
                type="button"
                data-magnetic="true"
                onClick={() => onSelectSection("#contact")}
                className="inline-flex items-center gap-2 border border-[#080B11]/25 bg-[var(--bg-card)] px-5 py-3 font-display text-sm font-medium text-[var(--ink-primary)] hover:border-[var(--ink-primary)] active:scale-[0.98] transition-[transform,border-color,color] duration-150"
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
            className={`relative min-w-0 w-full flex items-center justify-center lg:justify-end transition-opacity duration-700 ease-out delay-200 ${
              introDone ? "opacity-100" : "opacity-0"
            }`}
          >
            {/* Concentric Rotating Architectural Typography Vortex */}
            <svg
              aria-hidden="true"
              viewBox="0 0 460 460"
              className="pointer-events-none select-none absolute inset-0 m-auto lg:ml-auto lg:mr-4 w-[320px] sm:w-[420px] lg:w-[490px] max-w-full aspect-square"
            >
              <defs>
                <path
                  id="vortex-outer-ring"
                  d="M 230,230 m -208,0 a 208,208 0 1,1 416,0 a 208,208 0 1,1 -416,0"
                />
                <path
                  id="vortex-inner-ring"
                  d="M 230,230 m -166,0 a 166,166 0 1,1 332,0 a 166,166 0 1,1 -332,0"
                />
              </defs>
              <g className="animate-vortex-cw">
                <text
                  fill="rgba(8, 11, 17, 0.14)"
                  className="font-mono text-[10px] font-semibold tracking-[0.26em] uppercase"
                >
                  <textPath href="#vortex-outer-ring" startOffset="0%">
                    SAMO SCI 69 · FACULTY OF SCIENCE · PRINCE OF SONGKLA UNIVERSITY · HAT YAI ·{" "}
                  </textPath>
                </text>
              </g>
              <g className="animate-vortex-ccw">
                <text
                  fill="rgba(8, 11, 17, 0.10)"
                  className="font-mono text-[9.5px] font-medium tracking-[0.24em] uppercase"
                >
                  <textPath href="#vortex-inner-ring" startOffset="0%">
                    01 PUMPKIN BUILDING · 02 OCTAGON PLAZA · 03 SCIENCE HUB · SAMO SCI 69 ·{" "}
                  </textPath>
                </text>
              </g>
            </svg>

            <div className="relative z-10 w-full">
              <BscBuilding3D introDone={introDone} />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Editorial Footnote */}
      <div className="mx-auto max-w-[1280px] w-full px-5 sm:px-8 lg:px-12">
        <span
          aria-hidden="true"
          className={`block h-[1px] w-full bg-[var(--border-light)] origin-left transition-transform duration-700 ease-out delay-300 ${
            introDone ? "scale-x-100" : "scale-x-0"
          }`}
        />
        <div className="pt-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <p className="font-display text-xs sm:text-sm text-[var(--ink-secondary)]">
              {config.heroSubtitle}
            </p>
            <span
              ref={coordsRef}
              aria-hidden="true"
              className="hidden md:inline-flex items-center gap-1.5 font-mono text-[11px] tabular-nums text-[var(--ink-secondary)]"
            >
              X 0000 · Y 0000
            </span>
          </div>

          <button
            type="button"
            onClick={() => onSelectSection("#about")}
            className="group inline-flex items-center gap-2 font-display text-xs sm:text-sm font-medium text-[var(--ink-primary)] hover:underline underline-offset-4 active:scale-[0.98] transition-transform duration-150"
          >
            <span>เลื่อนลงเพื่อดูเพิ่มเติม</span>
            <ArrowDown className="h-3.5 w-3.5 animate-arrow-bob transition-transform duration-200 group-hover:translate-y-0.5" />
          </button>
        </div>
      </div>
    </section>
  );
}

interface WhoWeAreSlideProps {
  config: SiteConfig;
  memberCount: number;
  serviceCount: number;
}

export function WhoWeAreSlide({
  config,
  memberCount,
  serviceCount,
}: WhoWeAreSlideProps) {
  const [activeLandmarkId, setActiveLandmarkId] = useState<string>(
    PLAZA_LANDMARKS[0].id
  );

  return (
    <section
      id="about"
      aria-label="เราคือใครและพันธกิจสโมสรนักศึกษา"
      className="scroll-mt-16 relative overflow-hidden w-full bg-[var(--bg-ink)] bg-architectural-grid-dark text-[var(--ink-on-dark)]"
    >
      <ScienceConstellation className="opacity-65" />

      {/* Architectural #FFE600 Marquee Strip */}
      <div
        aria-hidden="true"
        className="relative z-10 w-full bg-[var(--accent)] text-[var(--ink-primary)] border-y border-black/15 py-2.5 overflow-hidden marquee-group select-none"
      >
        <div className="flex w-max items-center animate-marquee">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center shrink-0">
              {[0, 1].map((rep) => (
                <span
                  key={`${dup}-${rep}`}
                  className="inline-flex items-center gap-6 px-6 font-display text-xs sm:text-sm font-semibold whitespace-nowrap"
                >
                  <span>{PSU_MOTTO}</span>
                  <span className="h-1.5 w-1.5 bg-[var(--ink-primary)] shrink-0" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Dark Contrast Chapter: Who We Are + What We Do Bento */}
      <div className="relative z-10 mx-auto max-w-[1280px] w-full px-5 sm:px-8 lg:px-12 py-20 sm:py-28 space-y-16 sm:space-y-20">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] gap-10 lg:gap-14 items-center">
          <div className="space-y-5 min-w-0">
            <ScrollReveal variant="clip-up">
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-[-0.025em] text-white leading-[1.15]">
                {config.whoWeAreTitle}
              </h2>
            </ScrollReveal>

            <ScrollReveal delayMs={80}>
              <p className="font-display text-lg sm:text-xl font-medium text-[var(--accent)] leading-snug [text-wrap:balance]">
                {config.whoWeAreSubtitle}
              </p>
            </ScrollReveal>

            <ScrollReveal delayMs={150}>
              <p className="max-w-[60ch] text-base sm:text-[17px] text-[var(--ink-on-dark-muted)] leading-[1.75] select-text">
                {config.whoWeAreDescription}
              </p>
            </ScrollReveal>

            {/* Key Identity Metrics Strip */}
            <ScrollReveal delayMs={200}>
              <CadDrawFrame>
                <div className="grid grid-cols-3 border border-[var(--border-dark)] bg-[var(--bg-surface)] divide-x divide-[var(--border-dark)]">
                  <div className="p-3.5 sm:p-4">
                    <p className="font-mono text-2xl sm:text-3xl font-bold text-[var(--accent)]">
                      <AnimatedCounter target={69} durationMs={900} />
                    </p>
                    <p className="mt-0.5 font-display text-[11px] sm:text-xs text-slate-300">
                      วาระปีการศึกษา
                    </p>
                  </div>
                  <div className="p-3.5 sm:p-4">
                    <p className="font-mono text-2xl sm:text-3xl font-bold text-white">
                      <AnimatedCounter target={memberCount} durationMs={800} />
                    </p>
                    <p className="mt-0.5 font-display text-[11px] sm:text-xs text-slate-300">
                      สมาชิกทำเนียบฯ
                    </p>
                  </div>
                  <div className="p-3.5 sm:p-4">
                    <p className="font-mono text-2xl sm:text-3xl font-bold text-white">
                      <AnimatedCounter target={serviceCount} durationMs={700} />
                    </p>
                    <p className="mt-0.5 font-display text-[11px] sm:text-xs text-slate-300">
                      บริการออนไลน์
                    </p>
                  </div>
                </div>
              </CadDrawFrame>
            </ScrollReveal>

            {/* Synced Blueprint Landmark Quick-Selectors */}
            <ScrollReveal delayMs={240}>
              <div className="space-y-2 pt-1">
                <p className="font-mono text-[11px] text-slate-400">
                  สำรวจพื้นที่คณะวิทยาศาสตร์ (คลิกหรือชี้จุดบนแผนผัง):
                </p>
                <div
                  role="group"
                  aria-label="เลือกจุดสำคัญบนแบบแปลนคณะวิทยาศาสตร์"
                  className="grid grid-cols-1 sm:grid-cols-2 gap-2"
                >
                  {PLAZA_LANDMARKS.map((landmark) => {
                    const active = landmark.id === activeLandmarkId;
                    return (
                      <button
                        key={landmark.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setActiveLandmarkId(landmark.id)}
                        className={`inline-flex min-h-[38px] items-center justify-start gap-2 border px-3 py-2 text-left font-display text-xs active:scale-[0.98] transition-[transform,background-color,color,border-color] duration-150 ${
                          active
                            ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--ink-primary)] font-semibold"
                            : "border-[var(--border-dark)] bg-[var(--bg-surface)] text-slate-200 hover:border-white/45 hover:text-white"
                        }`}
                      >
                        <span
                          className={`font-mono text-[10px] ${
                            active
                              ? "text-[var(--ink-primary)]"
                              : "text-[var(--accent)]"
                          }`}
                        >
                          {landmark.code}
                        </span>
                        <span>{landmark.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </ScrollReveal>
          </div>

          <ScrollReveal delayMs={120} className="min-w-0 w-full">
            <PlazaBlueprintMap
              activeId={activeLandmarkId}
              onSelect={setActiveLandmarkId}
            />
          </ScrollReveal>
        </div>

        <CadSectionRule label="MISSION // 02" tone="dark" className="my-2" />

        {/* Core Missions 4-Card Bento Grid (1 #FFE600 Anchor + 3 #0D131F Tiles) */}
        <div id="what-we-do" className="space-y-8 sm:space-y-10">
          <div className="max-w-2xl space-y-2">
            <ScrollReveal variant="clip-up">
              <h3 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[-0.025em] text-white">
                {config.whatWeDoTitle}
              </h3>
            </ScrollReveal>
            <ScrollReveal delayMs={80}>
              <p className="text-base text-[var(--ink-on-dark-muted)]">
                {config.whatWeDoSubtitle}
              </p>
            </ScrollReveal>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-[var(--border-dark)]">
            {config.whatWeDoItems.map((item, idx) => {
              const isPrimary = idx === 0;
              return (
                <ScrollReveal
                  key={item.id}
                  delayMs={idx * 70}
                  className="border-r border-b border-[var(--border-dark)]"
                >
                  <div
                    className={`group relative h-full flex flex-col justify-between p-5 sm:p-6 transition-colors duration-200 ease-out ${
                      isPrimary
                        ? "bg-[var(--accent)] text-[var(--ink-primary)]"
                        : "bg-[var(--bg-surface)] text-white hover:bg-[#111A2B]"
                    }`}
                  >
                    {isPrimary && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 inset-x-0 h-[2px] overflow-hidden"
                      >
                        <span className="block h-full w-1/2 bg-gradient-to-r from-transparent via-[#080B11] to-transparent animate-border-beam" />
                      </span>
                    )}
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute top-0 inset-x-0 h-[2px] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out ${
                        isPrimary ? "bg-[var(--bg-ink)]" : "bg-[var(--accent)]"
                      }`}
                    />
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div
                          className={`flex h-10 w-10 items-center justify-center border transition-transform duration-200 group-hover:scale-105 ${
                            isPrimary
                              ? "border-black/25 bg-black/10"
                              : "border-[var(--border-dark)] bg-[var(--bg-ink)]"
                          }`}
                        >
                          {renderMissionIcon(item.icon, isPrimary)}
                        </div>

                        <div
                          aria-hidden="true"
                          className={`flex h-8 w-8 items-center justify-center ${
                            isPrimary
                              ? "bg-[var(--bg-ink)] text-[var(--accent)]"
                              : "bg-[var(--accent)] text-[var(--ink-primary)]"
                          }`}
                        >
                          <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </div>
                      </div>

                      <h4
                        className={`mt-5 font-display text-lg font-bold leading-snug ${
                          isPrimary ? "text-[var(--ink-primary)]" : "text-white"
                        }`}
                      >
                        {item.title}
                      </h4>

                      <p
                        className={`mt-2.5 text-sm leading-relaxed ${
                          isPrimary
                            ? "text-[#080B11]/85"
                            : "text-[var(--ink-on-dark-muted)]"
                        }`}
                      >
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
