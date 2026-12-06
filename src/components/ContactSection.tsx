"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  Instagram,
  MessageCircle,
  Share2,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { CadSectionRule } from "@/components/CadPrimitives";
import { ScrollReveal } from "@/components/ScrollReveal";
import { triggerSparkBurst } from "@/lib/spark-burst";
import { SiteConfig } from "@/types/hub";

interface ContactSectionProps {
  config: SiteConfig;
}

export function ContactSection({ config }: ContactSectionProps) {
  const [selectedBatchId, setSelectedBatchId] = useState<string>(
    config.lineBatches[0]?.id || ""
  );
  const [customBatchXX, setCustomBatchXX] = useState<string>("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const watermarkRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let rafId = 0;

    const updateParallax = () => {
      const sectionEl = sectionRef.current;
      const targetEl = watermarkRef.current;
      if (sectionEl && targetEl) {
        const rect = sectionEl.getBoundingClientRect();
        const vh = window.innerHeight || 1;
        const centerOffset = rect.top + rect.height / 2 - vh / 2;
        const norm = Math.max(-1, Math.min(1, centerOffset / vh));
        targetEl.style.transform = `translate3d(${(norm * -36).toFixed(1)}px, ${(norm * 24).toFixed(1)}px, 0)`;
      }
      rafId = 0;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateParallax);
      }
    };

    updateParallax();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const selectedBatch = useMemo(() => {
    return (
      config.lineBatches.find((b) => b.id === selectedBatchId) ||
      config.lineBatches[0] ||
      null
    );
  }, [config.lineBatches, selectedBatchId]);

  const trimmedCustomBatch = customBatchXX.trim();

  const matchedCustomBatch = useMemo(() => {
    if (!trimmedCustomBatch) return null;
    const normalized = trimmedCustomBatch.toLowerCase();
    return (
      config.lineBatches.find(
        (b) =>
          b.batchNumber.trim().toLowerCase() === normalized ||
          b.lineId.trim().toLowerCase() === normalized ||
          b.lineId.trim().toLowerCase() === `sci psu ${normalized}`
      ) || null
    );
  }, [config.lineBatches, trimmedCustomBatch]);

  const isUnlistedCustomBatch = Boolean(
    trimmedCustomBatch && !matchedCustomBatch
  );

  const effectiveLineLabel = matchedCustomBatch
    ? matchedCustomBatch.lineId
    : trimmedCustomBatch
      ? `SCI PSU ${trimmedCustomBatch}`
      : selectedBatch?.lineId || config.lineTitle;

  const effectiveLineDescription = matchedCustomBatch
    ? matchedCustomBatch.description
    : trimmedCustomBatch
      ? `ช่องทางติดต่อทางไลน์สำหรับนักศึกษาวิทยาศาสตร์ รุ่น ${trimmedCustomBatch} (รุ่นนี้ยังไม่มีลิงก์ตรง — คัดลอกชื่อไลน์แล้วค้นหาในแอป LINE ได้เลย)`
      : selectedBatch?.description || config.lineSubtitle;

  const effectiveLineUrl = isUnlistedCustomBatch
    ? null
    : matchedCustomBatch?.lineUrl || selectedBatch?.lineUrl || "https://line.me";

  const copyText = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
      setCopiedId(id);
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedId(null);
        copyTimerRef.current = null;
      }, 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <footer
      ref={sectionRef}
      id="contact"
      aria-label="ช่องทางติดต่อสโมสรนักศึกษาและส่วนท้ายเว็บไซต์"
      className="scroll-mt-16 relative overflow-hidden w-full bg-[var(--bg-paper)] bg-architectural-grid text-[var(--ink-primary)] border-t border-[var(--border-light)]"
    >
      {/* Scroll-Parallax Architectural Typography Watermark */}
      <div
        ref={watermarkRef}
        aria-hidden="true"
        className="pointer-events-none select-none absolute top-14 -right-8 font-display text-[5.5rem] sm:text-[9rem] lg:text-[12rem] font-bold tracking-[-0.04em] leading-none text-[#080B11]/[0.035] whitespace-nowrap will-change-transform"
      >
        SAMO SCI 69
      </div>

      {/* Light Architectural Contact Finale */}
      <div className="relative z-10 mx-auto max-w-[1280px] w-full px-5 sm:px-8 lg:px-12 pt-20 sm:pt-24 pb-16 sm:pb-20 space-y-8">
        <ScrollReveal className="max-w-2xl space-y-2.5">
          <ScrollReveal variant="clip-up">
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-[-0.025em] text-[var(--ink-primary)]">
              ช่องทางติดต่อสโมสรนักศึกษา
            </h2>
          </ScrollReveal>
          <p className="text-sm sm:text-base text-[var(--ink-secondary)]">
            เลือกติดต่อผ่านช่องทางที่สะดวก เรียงลำดับตามความเร็วในการตอบกลับ
            เพื่อการประสานงานและช่วยเหลือที่รวดเร็วที่สุด
          </p>
        </ScrollReveal>

        <CadSectionRule label="CONTACT // 05" tone="light" />

        {/* Balanced 6:6 Light Editorial Grid with Perforated Ticket-Stub Seam */}
        <ScrollReveal variant="shutter" delayMs={80}>
          <div className="grid grid-cols-1 lg:grid-cols-2 border border-[var(--border-light)] bg-[var(--bg-card)] divide-y lg:divide-y-0 lg:divide-x-0 select-text">
          {/* 1. LINE : SCI PSU XX */}
          <div className="cad-lock-card relative flex flex-col justify-between p-6 sm:p-8 border-t-4 border-t-[var(--accent)]">
            <span aria-hidden="true" className="cad-corner cad-corner-tl" />
            <span aria-hidden="true" className="cad-corner cad-corner-tr" />
            <span aria-hidden="true" className="cad-corner cad-corner-bl" />
            <span aria-hidden="true" className="cad-corner cad-corner-br" />
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[var(--bg-ink)] text-[var(--accent)]">
                    <MessageCircle className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--ink-primary)]">
                    LINE : {config.lineTitle}
                  </h3>
                </div>

                <span className="inline-flex items-center gap-1.5 bg-[var(--accent)] px-3 py-1 font-display text-xs font-semibold text-[var(--ink-primary)]">
                  <span
                    aria-hidden="true"
                    className="relative flex h-2 w-2 shrink-0 items-center justify-center"
                  >
                    <span className="animate-signal-pulse absolute inline-flex h-full w-full bg-[var(--bg-ink)]" />
                    <span className="relative inline-flex h-1.5 w-1.5 bg-[var(--bg-ink)]" />
                  </span>
                  <Zap className="h-3.5 w-3.5" />
                  <span>{config.lineResponseTime}</span>
                </span>
              </div>

              <p className="text-xs sm:text-sm text-[var(--ink-secondary)] border-l-2 border-[var(--accent)] pl-3">
                {config.lineSubtitle} (เช่น รุ่น 59 ให้ใช้{" "}
                <code className="bg-[var(--bg-ink)] px-1.5 py-0.5 font-mono text-xs font-semibold text-[var(--accent)]">
                  SCI PSU 59
                </code>
                )
              </p>

              {/* Batch Selector */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="custom-batch-xx"
                    className="font-display text-xs sm:text-sm font-medium text-[var(--ink-primary)]"
                  >
                    เลือกรุ่นวิทยาศาสตร์ที่เข้าเรียน (XX)
                  </label>
                  <input
                    id="custom-batch-xx"
                    type="text"
                    value={customBatchXX}
                    onChange={(e) => setCustomBatchXX(e.target.value)}
                    placeholder="พิมพ์เลขรุ่น XX..."
                    className="w-36 border border-[var(--border-light)] bg-[var(--bg-paper)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] placeholder:text-slate-500 focus:border-[var(--ink-primary)] focus:bg-[var(--bg-card)] focus:outline-none transition-colors duration-150"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {config.lineBatches.map((batch) => {
                    const active = matchedCustomBatch
                      ? matchedCustomBatch.id === batch.id
                      : !trimmedCustomBatch && batch.id === selectedBatch?.id;
                    return (
                      <button
                        key={batch.id}
                        type="button"
                        aria-pressed={active}
                        onClick={(e) => {
                          triggerSparkBurst(e);
                          setCustomBatchXX("");
                          setSelectedBatchId(batch.id);
                        }}
                        className={`px-3 py-2 font-mono text-xs font-semibold border active:scale-[0.98] transition-[transform,background-color,color,border-color] duration-150 ${
                          active
                            ? "border-[var(--bg-ink)] bg-[var(--bg-ink)] text-[var(--accent)]"
                            : "border-[var(--border-light)] bg-[var(--bg-paper)] text-[var(--ink-primary)] hover:border-[var(--ink-primary)]"
                        }`}
                      >
                        {batch.title}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected LINE ID Inset Box */}
              <div className="border border-[var(--border-light)] bg-[var(--bg-paper)] p-4">
                <div
                  key={effectiveLineLabel}
                  className="space-y-1.5 animate-batch-swap"
                >
                  <span className="inline-block bg-[var(--accent)] px-2 py-0.5 font-mono text-sm sm:text-base font-bold text-[var(--ink-primary)]">
                    {effectiveLineLabel}
                  </span>
                  <p className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed">
                    {effectiveLineDescription}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-[var(--border-light)] flex flex-wrap items-center justify-end gap-2.5">
              {effectiveLineUrl ? (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      triggerSparkBurst(e);
                      copyText(effectiveLineLabel, "line-batch");
                    }}
                    className="inline-flex h-10 items-center gap-1.5 border border-[var(--border-light)] bg-[var(--bg-paper)] px-3.5 font-display text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--ink-primary)] active:scale-[0.97] transition-[transform,border-color,color] duration-150"
                  >
                    {copiedId === "line-batch" ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[var(--ink-primary)] animate-copy-pop" />
                        <span>คัดลอกแล้ว</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>คัดลอกชื่อไลน์</span>
                      </>
                    )}
                  </button>

                  <a
                    href={effectiveLineUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex h-10 flex-1 sm:flex-none items-center justify-center gap-2.5 bg-[var(--accent)] px-4 font-display text-xs sm:text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-ink)] hover:text-[var(--accent)] active:scale-[0.98] transition-[transform,background-color,color] duration-150"
                  >
                    <span>ติดต่อทาง LINE</span>
                    <span className="border-l border-dashed border-[#080B11]/30 group-hover:border-[#FFE600]/40 pl-2.5">
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </a>
                </>
              ) : (
                <button
                  type="button"
                  onClick={(e) => {
                    triggerSparkBurst(e);
                    copyText(effectiveLineLabel, "line-batch");
                  }}
                  className="group inline-flex h-10 flex-1 sm:flex-none items-center justify-center gap-2 bg-[var(--accent)] px-5 font-display text-xs sm:text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-ink)] hover:text-[var(--accent)] active:scale-[0.98] transition-[transform,background-color,color] duration-150"
                >
                  {copiedId === "line-batch" ? (
                    <>
                      <Check className="h-4 w-4 animate-copy-pop" />
                      <span>คัดลอกแล้ว — ค้นหาใน LINE</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>คัดลอกชื่อไลน์เพื่อค้นหา</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Right Column: Instagram & Facebook */}
          <div className="cad-lock-card relative grid grid-cols-1 divide-y divide-[var(--border-light)] lg:border-l lg:border-dashed lg:border-[#080B11]/25">
            <span
              aria-hidden="true"
              className="hidden lg:block pointer-events-none absolute -top-2.5 -left-2.5 z-20 h-5 w-5 rounded-full bg-[var(--bg-paper)] border border-[var(--border-light)]"
            />
            <span
              aria-hidden="true"
              className="hidden lg:block pointer-events-none absolute -bottom-2.5 -left-2.5 z-20 h-5 w-5 rounded-full bg-[var(--bg-paper)] border border-[var(--border-light)]"
            />
            <span aria-hidden="true" className="cad-corner cad-corner-tl" />
            <span aria-hidden="true" className="cad-corner cad-corner-tr" />
            <span aria-hidden="true" className="cad-corner cad-corner-bl" />
            <span aria-hidden="true" className="cad-corner cad-corner-br" />
            {/* 2. Instagram : samosci.psu_official */}
            <div className="group/tile relative flex flex-col justify-between p-6 sm:p-8 hover:bg-[#F4F4F0]/60 transition-colors duration-200">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-[2px] bg-[var(--accent)] origin-left scale-x-0 group-hover/tile:scale-x-100 transition-transform duration-300 ease-out"
              />
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[var(--bg-ink)] text-[var(--accent)]">
                      <Instagram className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-display text-xs text-[var(--ink-secondary)]">
                        Instagram
                      </p>
                      <h3 className="font-mono text-base sm:text-lg font-bold text-[var(--ink-primary)] break-all">
                        {config.igHandle}
                      </h3>
                    </div>
                  </div>

                  <span className="inline-flex w-fit items-center gap-1.5 border border-[var(--border-light)] bg-[var(--bg-paper)] px-2.5 py-1 font-display text-xs font-medium text-[var(--ink-primary)]">
                    <Clock className="h-3.5 w-3.5 text-[var(--ink-secondary)]" />
                    <span>{config.igResponseTime}</span>
                  </span>
                </div>

                <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                  ติดตามข่าวสาร ภาพบรรยากาศกิจกรรม รีแคปโครงการ และทักข้อความ DM
                  สอบถามข้อมูลทั่วไปได้ตลอดเวลา
                </p>
              </div>

              <div className="mt-6 pt-5 border-t border-[var(--border-light)] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={(e) => {
                    triggerSparkBurst(e);
                    copyText(config.igHandle, "ig-handle");
                  }}
                  aria-label="คัดลอกชื่อ Instagram"
                  className="inline-flex h-10 shrink-0 items-center gap-1.5 border border-[var(--border-light)] bg-[var(--bg-paper)] px-3 font-display text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--ink-primary)] active:scale-[0.97] transition-[transform,border-color,color] duration-150"
                >
                  {copiedId === "ig-handle" ? (
                    <>
                      <Check className="h-3.5 w-3.5 animate-copy-pop" />
                      <span>คัดลอกแล้ว</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>คัดลอก</span>
                    </>
                  )}
                </button>

                <a
                  href={config.igUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex h-10 items-center justify-center gap-2 bg-[var(--accent)] px-4 font-display text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-ink)] hover:text-[var(--accent)] active:scale-[0.98] transition-[transform,background-color,color] duration-150"
                >
                  <span>เปิด Instagram</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </div>
            </div>

            {/* 3. Facebook : SCIstudentPSU */}
            <div className="group/tile relative flex flex-col justify-between p-6 sm:p-8 hover:bg-[#F4F4F0]/60 transition-colors duration-200">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-[2px] bg-[var(--accent)] origin-left scale-x-0 group-hover/tile:scale-x-100 transition-transform duration-300 ease-out"
              />
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[var(--bg-ink)] text-[var(--accent)]">
                      <Share2 className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-display text-xs text-[var(--ink-secondary)]">
                        Facebook Page
                      </p>
                      <h3 className="font-mono text-base sm:text-lg font-bold text-[var(--ink-primary)] break-all">
                        {config.fbName}
                      </h3>
                    </div>
                  </div>

                  <span className="inline-flex w-fit items-center gap-1.5 border border-[var(--border-light)] bg-[var(--bg-paper)] px-2.5 py-1 font-display text-xs font-medium text-[var(--ink-primary)]">
                    <Clock className="h-3.5 w-3.5 text-[var(--ink-secondary)]" />
                    <span>{config.fbResponseTime}</span>
                  </span>
                </div>

                <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                  ประกาศอย่างเป็นทางการ กำหนดการโครงการ เอกสารประชาสัมพันธ์
                  และติดต่อประสานงานผ่าน Inbox เพจ
                </p>
              </div>

              <div className="mt-6 pt-5 border-t border-[var(--border-light)] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={(e) => {
                    triggerSparkBurst(e);
                    copyText(config.fbName, "fb-name");
                  }}
                  aria-label="คัดลอกชื่อ Facebook"
                  className="inline-flex h-10 shrink-0 items-center gap-1.5 border border-[var(--border-light)] bg-[var(--bg-paper)] px-3 font-display text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--ink-primary)] active:scale-[0.97] transition-[transform,border-color,color] duration-150"
                >
                  {copiedId === "fb-name" ? (
                    <>
                      <Check className="h-3.5 w-3.5 animate-copy-pop" />
                      <span>คัดลอกแล้ว</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>คัดลอก</span>
                    </>
                  )}
                </button>

                <a
                  href={config.fbUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex h-10 items-center justify-center gap-2 bg-[var(--accent)] px-4 font-display text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-ink)] hover:text-[var(--accent)] active:scale-[0.98] transition-[transform,background-color,color] duration-150"
                >
                  <span>เปิด Facebook</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </div>
            </div>
          </div>
          </div>
        </ScrollReveal>

        <span className="sr-only" role="status" aria-live="polite">
          {copiedId ? "คัดลอกข้อความเรียบร้อยแล้ว" : ""}
        </span>
      </div>

      {/* Dark Navy-Slate Blueprint Footer Bar (ONLY place with Admin Backend link) */}
      <div className="relative z-10 w-full bg-[var(--bg-surface)] bg-architectural-grid-dark text-[var(--ink-on-dark)] border-t-2 border-[var(--accent)]">
        <div className="mx-auto max-w-[1280px] w-full px-5 sm:px-8 lg:px-12 py-6 sm:py-7 pr-16 sm:pr-20 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <img
              src="/assets/logo-text-white.svg"
              alt="SAMO SCI PSU"
              className="h-9 sm:h-10 w-auto object-contain shrink-0"
            />
            <div className="border-l border-[#FFE600]/35 pl-3.5">
              <p className="font-display text-sm sm:text-base font-bold text-white leading-tight">
                สโมสรนักศึกษาคณะวิทยาศาสตร์
              </p>
              <p className="text-xs text-slate-300 mt-0.5">
                มหาวิทยาลัยสงขลานครินทร์ วิทยาเขตหาดใหญ่
              </p>
            </div>
          </div>

          <Link
            href="/admin"
            data-magnetic="true"
            className="group inline-flex items-center gap-2 border border-[#FFE600]/60 bg-[var(--bg-ink)] px-4 py-2.5 font-display text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--ink-primary)] hover:border-[var(--accent)] active:scale-[0.98] transition-[transform,background-color,color,border-color] duration-150 shrink-0"
          >
            <ShieldCheck className="h-4 w-4 text-[var(--accent)] group-hover:text-[var(--ink-primary)] transition-transform duration-200 group-hover:scale-110" />
            <span>ระบบหลังบ้าน</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
