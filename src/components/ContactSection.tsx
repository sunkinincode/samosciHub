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
import { ScrollReveal } from "@/components/ScrollReveal";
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

  const isUnlistedCustomBatch = Boolean(trimmedCustomBatch && !matchedCustomBatch);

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
      id="contact"
      aria-label="ช่องทางติดต่อสโมสรนักศึกษาและส่วนท้ายเว็บไซต์"
      className="w-full bg-[var(--bg-ink)] text-[var(--ink-on-dark)] pt-20 sm:pt-24 pb-10 sm:pb-12 border-t border-[var(--border-dark)]"
    >
      <div className="mx-auto max-w-[1280px] w-full px-5 sm:px-8 lg:px-12 space-y-10">
        {/* Full-Width Header Divider */}
        <div className="w-full space-y-6">
          <ScrollReveal className="max-w-2xl space-y-2.5">
            <ScrollReveal variant="clip-up">
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-[-0.025em] text-white">
                ช่องทางติดต่อสโมสรนักศึกษา
              </h2>
            </ScrollReveal>
            <p className="text-sm sm:text-base text-[var(--ink-on-dark-muted)]">
              เลือกติดต่อผ่านช่องทางที่สะดวก เรียงลำดับตามความเร็วในการตอบกลับ
              เพื่อการประสานงานและช่วยเหลือที่รวดเร็วที่สุด
            </p>
          </ScrollReveal>

          <ScrollReveal
            variant="line-x"
            className="h-[1px] w-full bg-[var(--border-dark)]"
          />
        </div>

        {/* Balanced 6:6 Unified Dark Editorial Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 border border-[var(--border-dark)] bg-[var(--bg-surface)] divide-y lg:divide-y-0 lg:divide-x divide-[var(--border-dark)] select-text">
          {/* 1. LINE : SCI PSU XX */}
          <div className="relative flex flex-col justify-between p-6 sm:p-8 border-t-2 border-t-[var(--accent)]">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[var(--accent)] text-[var(--ink-primary)]">
                    <MessageCircle className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                    LINE : {config.lineTitle}
                  </h3>
                </div>

                <span className="inline-flex items-center gap-1.5 bg-[var(--accent)] px-3 py-1 font-display text-xs font-semibold text-[var(--ink-primary)]">
                  <Zap className="h-3.5 w-3.5" />
                  <span>{config.lineResponseTime}</span>
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-300 border-l-2 border-[var(--accent)] pl-3">
                {config.lineSubtitle} (เช่น รุ่น 59 ให้ใช้{" "}
                <code className="font-mono font-semibold text-[var(--accent)]">
                  SCI PSU 59
                </code>
                )
              </p>

              {/* Batch Selector */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="custom-batch-xx"
                    className="font-display text-xs sm:text-sm font-medium text-slate-200"
                  >
                    เลือกรุ่นวิทยาศาสตร์ที่เข้าเรียน (XX)
                  </label>
                  <input
                    id="custom-batch-xx"
                    type="text"
                    value={customBatchXX}
                    onChange={(e) => setCustomBatchXX(e.target.value)}
                    placeholder="พิมพ์เลขรุ่น XX..."
                    className="w-36 border border-[var(--border-dark)] bg-[var(--bg-ink)] px-3 py-1.5 text-xs font-medium text-white placeholder:text-slate-500 focus:border-[var(--accent)] focus:outline-none transition-colors duration-150"
                  />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {config.lineBatches.map((batch) => {
                    const active = matchedCustomBatch
                      ? matchedCustomBatch.id === batch.id
                      : !trimmedCustomBatch && batch.id === selectedBatch?.id;
                    return (
                      <button
                        key={batch.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setCustomBatchXX("");
                          setSelectedBatchId(batch.id);
                        }}
                        className={`px-3 py-1.5 font-mono text-xs font-semibold border active:scale-[0.97] transition-[transform,background-color,color,border-color] duration-150 ${
                          active
                            ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--ink-primary)]"
                            : "border-[var(--border-dark)] bg-[var(--bg-ink)] text-slate-200 hover:border-white/40 hover:text-white"
                        }`}
                      >
                        {batch.title}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected LINE ID Summary */}
              <div className="border-t border-[var(--border-dark)] pt-4">
                <div
                  key={effectiveLineLabel}
                  className="space-y-1 animate-batch-swap"
                >
                  <p className="font-mono text-base font-bold text-[var(--accent)]">
                    {effectiveLineLabel}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {effectiveLineDescription}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-[var(--border-dark)] flex flex-wrap items-center justify-end gap-2.5">
              {effectiveLineUrl ? (
                <>
                  <button
                    type="button"
                    onClick={() => copyText(effectiveLineLabel, "line-batch")}
                    className="inline-flex h-10 items-center gap-1.5 border border-[var(--border-dark)] bg-[var(--bg-ink)] px-3.5 font-display text-xs font-medium text-slate-200 hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.97] transition-[transform,border-color,color] duration-150"
                  >
                    {copiedId === "line-batch" ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[var(--accent)] animate-copy-pop" />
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
                    className="group inline-flex h-10 flex-1 sm:flex-none items-center justify-center gap-2 bg-[var(--accent)] px-5 font-display text-xs sm:text-sm font-semibold text-[var(--ink-primary)] hover:bg-white active:scale-[0.98] transition-[transform,background-color] duration-150"
                  >
                    <span>ติดต่อทาง LINE</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => copyText(effectiveLineLabel, "line-batch")}
                  className="group inline-flex h-10 flex-1 sm:flex-none items-center justify-center gap-2 bg-[var(--accent)] px-5 font-display text-xs sm:text-sm font-semibold text-[var(--ink-primary)] hover:bg-white active:scale-[0.98] transition-[transform,background-color] duration-150"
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
          <div className="grid grid-cols-1 divide-y divide-[var(--border-dark)]">
            {/* 2. Instagram : samosci.psu_official */}
            <div className="group/tile relative flex flex-col justify-between p-6 sm:p-8 hover:bg-[#111A2B] transition-colors duration-200">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-[2px] bg-[var(--accent)] origin-left scale-x-0 group-hover/tile:scale-x-100 transition-transform duration-300 ease-out"
              />
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[var(--border-dark)] bg-[var(--bg-ink)] text-[var(--accent)]">
                      <Instagram className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-display text-xs text-slate-400">
                        Instagram
                      </p>
                      <h3 className="font-mono text-base sm:text-lg font-bold text-white break-all">
                        {config.igHandle}
                      </h3>
                    </div>
                  </div>

                  <span className="inline-flex w-fit items-center gap-1.5 border border-[var(--border-dark)] bg-[var(--bg-ink)] px-2.5 py-1 font-display text-xs text-slate-200">
                    <Clock className="h-3.5 w-3.5 text-[var(--accent)]" />
                    <span>{config.igResponseTime}</span>
                  </span>
                </div>

                <p className="text-sm text-slate-300 leading-relaxed">
                  ติดตามข่าวสาร ภาพบรรยากาศกิจกรรม รีแคปโครงการ และทักข้อความ DM
                  สอบถามข้อมูลทั่วไปได้ตลอดเวลา
                </p>
              </div>

              <div className="mt-6 pt-5 border-t border-[var(--border-dark)] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => copyText(config.igHandle, "ig-handle")}
                  aria-label="คัดลอกชื่อ Instagram"
                  title={copiedId === "ig-handle" ? "คัดลอกแล้ว" : "คัดลอกชื่อ Instagram"}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[var(--border-dark)] bg-[var(--bg-ink)] text-slate-300 hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.95] transition-[transform,border-color,color] duration-150"
                >
                  {copiedId === "ig-handle" ? (
                    <Check className="h-4 w-4 text-[var(--accent)] animate-copy-pop" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>

                <a
                  href={config.igUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex h-10 items-center justify-center gap-2 bg-[var(--accent)] px-4 font-display text-xs font-semibold text-[var(--ink-primary)] hover:bg-white active:scale-[0.98] transition-[transform,background-color] duration-150"
                >
                  <span>เปิด Instagram</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </div>
            </div>

            {/* 3. Facebook : SCIstudentPSU */}
            <div className="group/tile relative flex flex-col justify-between p-6 sm:p-8 hover:bg-[#111A2B] transition-colors duration-200">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-[2px] bg-[var(--accent)] origin-left scale-x-0 group-hover/tile:scale-x-100 transition-transform duration-300 ease-out"
              />
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[var(--border-dark)] bg-[var(--bg-ink)] text-[var(--accent)]">
                      <Share2 className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-display text-xs text-slate-400">
                        Facebook Page
                      </p>
                      <h3 className="font-mono text-base sm:text-lg font-bold text-white break-all">
                        {config.fbName}
                      </h3>
                    </div>
                  </div>

                  <span className="inline-flex w-fit items-center gap-1.5 border border-[var(--border-dark)] bg-[var(--bg-ink)] px-2.5 py-1 font-display text-xs text-slate-200">
                    <Clock className="h-3.5 w-3.5 text-[var(--accent)]" />
                    <span>{config.fbResponseTime}</span>
                  </span>
                </div>

                <p className="text-sm text-slate-300 leading-relaxed">
                  ประกาศอย่างเป็นทางการ กำหนดการโครงการ เอกสารประชาสัมพันธ์
                  และติดต่อประสานงานผ่าน Inbox เพจ
                </p>
              </div>

              <div className="mt-6 pt-5 border-t border-[var(--border-dark)] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => copyText(config.fbName, "fb-name")}
                  aria-label="คัดลอกชื่อ Facebook"
                  title={copiedId === "fb-name" ? "คัดลอกแล้ว" : "คัดลอกชื่อ Facebook"}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[var(--border-dark)] bg-[var(--bg-ink)] text-slate-300 hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.95] transition-[transform,border-color,color] duration-150"
                >
                  {copiedId === "fb-name" ? (
                    <Check className="h-4 w-4 text-[var(--accent)] animate-copy-pop" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>

                <a
                  href={config.fbUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex h-10 items-center justify-center gap-2 bg-[var(--accent)] px-4 font-display text-xs font-semibold text-[var(--ink-primary)] hover:bg-white active:scale-[0.98] transition-[transform,background-color] duration-150"
                >
                  <span>เปิด Facebook</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <span className="sr-only" role="status" aria-live="polite">
          {copiedId ? "คัดลอกข้อความเรียบร้อยแล้ว" : ""}
        </span>

        {/* Footer Bar (ONLY place with Admin Backend link) */}
        <div className="pt-6 border-t border-[var(--border-dark)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <img
              src="/assets/logo-text-white.svg"
              alt="SAMO SCI PSU"
              className="h-8 w-auto object-contain shrink-0"
            />
            <div className="text-xs text-slate-400 min-w-0">
              <p className="font-display text-white font-semibold">
                สโมสรนักศึกษาคณะวิทยาศาสตร์
              </p>
              <p className="mt-0.5">
                มหาวิทยาลัยสงขลานครินทร์ วิทยาเขตหาดใหญ่
              </p>
            </div>
          </div>

          <Link
            href="/admin"
            className="group inline-flex shrink-0 items-center gap-2 border border-[var(--border-dark)] bg-[var(--bg-surface)] px-4 py-2 font-display text-xs font-medium text-slate-200 hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.98] transition-[transform,border-color,color] duration-150"
          >
            <ShieldCheck className="h-4 w-4 text-[var(--accent)] transition-transform duration-200 group-hover:scale-110" />
            <span>ระบบหลังบ้าน</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
