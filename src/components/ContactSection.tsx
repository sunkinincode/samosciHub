"use client";

import React, { useMemo, useState } from "react";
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

  const selectedBatch = useMemo(() => {
    return (
      config.lineBatches.find((b) => b.id === selectedBatchId) ||
      config.lineBatches[0] ||
      null
    );
  }, [config.lineBatches, selectedBatchId]);

  const effectiveLineLabel = customBatchXX.trim()
    ? `SCI PSU ${customBatchXX.trim()}`
    : selectedBatch?.lineId || config.lineTitle;

  const effectiveLineDescription = customBatchXX.trim()
    ? `ช่องทางติดต่อทางไลน์สำหรับนักศึกษาวิทยาศาสตร์ รุ่น ${customBatchXX.trim()} (ค้นหาชื่อ: SCI PSU ${customBatchXX.trim()})`
    : selectedBatch?.description || config.lineSubtitle;

  const effectiveLineUrl = selectedBatch?.lineUrl || "https://line.me";

  const copyText = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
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
        <ScrollReveal className="max-w-2xl space-y-2.5 border-b border-[var(--border-dark)] pb-6">
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-[-0.025em] text-white">
            ช่องทางติดต่อสโมสรนักศึกษา
          </h2>
          <p className="text-sm sm:text-base text-[var(--ink-on-dark-muted)]">
            เลือกติดต่อผ่านช่องทางที่สะดวก เรียงลำดับตามความเร็วในการตอบกลับ
            เพื่อการประสานงานและช่วยเหลือที่รวดเร็วที่สุด
          </p>
        </ScrollReveal>

        {/* Contrast Split Grid: Solid Signal Yellow LINE Block vs Dark IG/FB Tiles */}
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-[var(--border-dark)] select-text">
          {/* 1. LINE : SCI PSU XX (Solid #FFE600 Yellow Block) */}
          <div className="lg:col-span-7 flex flex-col justify-between bg-[var(--accent)] text-[var(--ink-primary)] p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-black/15">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center bg-[var(--bg-ink)] text-[var(--accent)]">
                    <MessageCircle className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--ink-primary)]">
                    LINE : {config.lineTitle}
                  </h3>
                </div>

                <span className="inline-flex items-center gap-1.5 bg-[var(--bg-ink)] px-3 py-1 font-display text-xs font-semibold text-[var(--accent)]">
                  <Zap className="h-3.5 w-3.5" />
                  <span>{config.lineResponseTime}</span>
                </span>
              </div>

              <p className="text-xs sm:text-sm font-medium text-[var(--ink-primary)]/85 border-l-2 border-[var(--ink-primary)] pl-3">
                {config.lineSubtitle} (เช่น รุ่น 59 ให้ใช้{" "}
                <code className="font-mono font-bold underline">SCI PSU 59</code>)
              </p>

              {/* Batch Selector */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="custom-batch-xx"
                    className="font-display text-xs sm:text-sm font-semibold text-[var(--ink-primary)]"
                  >
                    เลือกรุ่นวิทยาศาสตร์ที่เข้าเรียน (XX)
                  </label>
                  <input
                    id="custom-batch-xx"
                    type="text"
                    value={customBatchXX}
                    onChange={(e) => setCustomBatchXX(e.target.value)}
                    placeholder="พิมพ์เลขรุ่น XX..."
                    className="w-36 border border-black/30 bg-[var(--bg-card)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] placeholder:text-slate-500 focus:border-[var(--ink-primary)] focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {config.lineBatches.map((batch) => {
                    const active =
                      !customBatchXX.trim() && batch.id === selectedBatch?.id;
                    return (
                      <button
                        key={batch.id}
                        type="button"
                        onClick={() => {
                          setCustomBatchXX("");
                          setSelectedBatchId(batch.id);
                        }}
                        className={`px-3 py-1.5 font-mono text-xs font-semibold border active:scale-[0.97] transition-[transform,background-color,color] duration-150 ${
                          active
                            ? "border-[var(--ink-primary)] bg-[var(--bg-ink)] text-[var(--accent)]"
                            : "border-black/25 bg-black/[0.06] text-[var(--ink-primary)] hover:bg-black/15"
                        }`}
                      >
                        {batch.title}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Flat Hairline-Separated Selected LINE ID (No nested card) */}
              <div className="border-t border-b border-black/20 py-3.5">
                <div
                  key={effectiveLineLabel}
                  className="space-y-1 animate-batch-swap"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-base font-bold text-[var(--ink-primary)]">
                      {effectiveLineLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText(effectiveLineLabel, "line-batch")}
                      className="inline-flex items-center gap-1.5 border border-black/25 bg-black/[0.07] px-3 py-1 font-display text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-ink)] hover:text-[var(--accent)] active:scale-[0.97] transition-[transform,background-color,color] duration-150"
                    >
                      {copiedId === "line-batch" ? (
                        <>
                          <Check className="h-3.5 w-3.5 animate-copy-pop" />
                          <span>คัดลอกแล้ว</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>คัดลอกชื่อไลน์</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--ink-primary)]/80">
                    {effectiveLineDescription}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 font-display text-xs font-semibold text-[var(--ink-primary)]">
                <Clock className="h-4 w-4 shrink-0" />
                <span>{config.lineResponseTime}</span>
              </div>

              <a
                href={effectiveLineUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex w-full sm:w-auto shrink-0 items-center justify-center gap-2 bg-[var(--bg-ink)] px-5 py-2.5 font-display text-sm font-semibold text-[var(--accent)] hover:bg-black active:scale-[0.98] transition-[transform,background-color] duration-150"
              >
                <span>ติดต่อทาง LINE</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>
          </div>

          {/* Right Column: Instagram & Facebook */}
          <div className="lg:col-span-5 grid grid-cols-1 divide-y divide-[var(--border-dark)] bg-[var(--bg-surface)]">
            {/* 2. Instagram : samosci.psu_official */}
            <div className="flex flex-col justify-between p-6 sm:p-7 hover:bg-[#111A2B] transition-colors duration-200">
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

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  ติดตามข่าวสาร ภาพบรรยากาศกิจกรรม รีแคปโครงการ และทักข้อความ DM
                  สอบถามข้อมูลทั่วไปได้ตลอดเวลา
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-[var(--border-dark)] flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-400">
                  ระยะเวลาตอบกลับ{" "}
                  <strong className="font-medium text-white">
                    {config.igResponseTime}
                  </strong>
                </span>

                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={() => copyText(config.igHandle, "ig-handle")}
                    aria-label="คัดลอกชื่อ Instagram"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-[var(--border-dark)] bg-[var(--bg-ink)] text-slate-300 hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.95] transition-[transform,border-color,color] duration-150"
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
                    className="group inline-flex items-center justify-center gap-2 bg-[var(--accent)] px-3.5 py-2 font-display text-xs font-semibold text-[var(--ink-primary)] hover:bg-white active:scale-[0.98] transition-[transform,background-color] duration-150"
                  >
                    <span>เปิด Instagram</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* 3. Facebook : SCIstudentPSU */}
            <div className="flex flex-col justify-between p-6 sm:p-7 hover:bg-[#111A2B] transition-colors duration-200">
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

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  ประกาศอย่างเป็นทางการ กำหนดการโครงการ เอกสารประชาสัมพันธ์
                  และติดต่อประสานงานผ่าน Inbox เพจ
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-[var(--border-dark)] flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-400">
                  ระยะเวลาตอบกลับ{" "}
                  <strong className="font-medium text-white">
                    {config.fbResponseTime}
                  </strong>
                </span>

                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={() => copyText(config.fbName, "fb-name")}
                    aria-label="คัดลอกชื่อ Facebook"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-[var(--border-dark)] bg-[var(--bg-ink)] text-slate-300 hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.95] transition-[transform,border-color,color] duration-150"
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
                    className="group inline-flex items-center justify-center gap-2 bg-[var(--accent)] px-3.5 py-2 font-display text-xs font-semibold text-[var(--ink-primary)] hover:bg-white active:scale-[0.98] transition-[transform,background-color] duration-150"
                  >
                    <span>เปิด Facebook</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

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
