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
  isActive?: boolean;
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
      className="w-full bg-[#080B11] text-white pt-20 sm:pt-24 pb-10 sm:pb-12 px-5 sm:px-10 lg:px-14 border-t border-white/15"
    >
      <div className="mx-auto max-w-[1360px] w-full space-y-8 sm:space-y-10">
        <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/15 pb-5">
          <div className="max-w-2xl space-y-2">
            <p className="font-mono text-xs tracking-widest text-[#FFE600] uppercase">
              05 / 05 · OFFICIAL CHANNELS
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-[-0.025em] text-white">
              ช่องทางติดต่อสโมสรนักศึกษา
            </h2>
            <p className="text-sm sm:text-base text-slate-300">
              เลือกติดต่อผ่านช่องทางที่สะดวก เรียงลำดับตามความเร็วในการตอบกลับ
              เพื่อการประสานงานและช่วยเหลือที่รวดเร็วที่สุด
            </p>
          </div>

          <span className="font-mono text-xs text-slate-400 shrink-0">
            SAMO SCI 69 · PSU HAT YAI
          </span>
        </ScrollReveal>

        {/* Contrast Split Grid: Solid Signal Yellow LINE Block vs Dark IG/FB Tiles */}
        <div className="grid grid-cols-1 md:grid-cols-12 border border-white/15 select-text">
          {/* 1. LINE : SCI PSU XX (Solid #FFE600 Yellow Block) */}
          <div className="group/tile relative md:col-span-6 h-full flex flex-col justify-between bg-[#FFE600] text-[#080B11] p-5 sm:p-7 border-b md:border-b-0 md:border-r border-black/15">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 inset-x-0 h-[2px] bg-[#080B11] origin-left scale-x-0 group-hover/tile:scale-x-100 transition-transform duration-300 ease-out"
            />
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center bg-[#080B11] text-[#FFE600]">
                    <MessageCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#080B11]/75">
                      PRIORITY 01 · LINE
                    </p>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-[#080B11]">
                      LINE : {config.lineTitle}
                    </h3>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 bg-[#080B11] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#FFE600]">
                  <Zap className="h-3.5 w-3.5" />
                  <span>{config.lineResponseTime}</span>
                </span>
              </div>

              <p className="border border-black/20 bg-black/5 px-3 py-2 text-xs font-medium text-[#080B11]">
                หมายเหตุ: {config.lineSubtitle} (เช่น รุ่น 59 ให้ใช้{" "}
                <code className="font-mono font-bold underline">SCI PSU 59</code>)
              </p>

              {/* Batch Selector */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="custom-batch-xx"
                    className="text-xs font-bold uppercase tracking-wide text-[#080B11]"
                  >
                    เลือกรุ่นวิทยาศาสตร์ที่เข้าเรียน (XX):
                  </label>
                  <input
                    id="custom-batch-xx"
                    type="text"
                    value={customBatchXX}
                    onChange={(e) => setCustomBatchXX(e.target.value)}
                    placeholder="พิมพ์เลขรุ่น XX..."
                    className="w-36 border border-[#080B11]/35 bg-white px-2.5 py-1 text-xs font-medium text-[#080B11] placeholder:text-slate-500 focus:border-[#080B11] focus:outline-none"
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
                        className={`px-2.5 py-1 font-mono text-xs font-semibold border active:scale-[0.97] transition-all duration-150 ${
                          active
                            ? "border-[#080B11] bg-[#080B11] text-[#FFE600]"
                            : "border-[#080B11]/25 bg-white/80 text-[#080B11] hover:bg-[#080B11]/10"
                        }`}
                      >
                        {batch.title}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected Batch Box */}
              <div className="border border-[#080B11]/25 bg-white p-3.5 space-y-1">
                <div
                  key={effectiveLineLabel}
                  className="space-y-1 animate-batch-swap"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-bold text-[#080B11]">
                      {effectiveLineLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText(effectiveLineLabel, "line-batch")}
                      className="inline-flex items-center gap-1.5 border border-[#080B11]/25 bg-[#F4F4F0] px-2.5 py-1 font-mono text-xs font-semibold text-[#080B11] hover:bg-[#080B11] hover:text-[#FFE600] active:scale-[0.97] transition-all duration-150"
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
                  <p className="text-xs text-slate-700">
                    {effectiveLineDescription}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-black/15 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-[#080B11]">
                <Clock className="h-4 w-4 shrink-0" />
                <span>{config.lineResponseTime}</span>
              </div>

              <a
                href={effectiveLineUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex w-full sm:w-auto shrink-0 items-center justify-center gap-2 bg-[#080B11] px-4 py-2.5 text-sm font-bold text-[#FFE600] hover:bg-black active:scale-[0.98] transition-all duration-150"
              >
                <span>ติดต่อทาง LINE</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>
          </div>

          {/* Right Column: Instagram & Facebook */}
          <div className="md:col-span-6 grid grid-cols-1 divide-y divide-white/15 bg-[#0D131F]">
            {/* 2. Instagram : samosci.psu_official */}
            <div className="group/tile relative flex flex-col justify-between p-5 sm:p-7 hover:bg-[#111A2B] transition-colors duration-200">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-[2px] bg-[#FFE600] origin-left scale-x-0 group-hover/tile:scale-x-100 transition-transform duration-300 ease-out"
              />
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-white/20 bg-[#080B11] text-[#FFE600]">
                      <Instagram className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] text-slate-400">
                        PRIORITY 02 · IG
                      </p>
                      <h3 className="font-display text-lg sm:text-xl font-bold text-white break-all">
                        {config.igHandle}
                      </h3>
                    </div>
                  </div>

                  <span className="inline-flex w-fit items-center gap-1.5 border border-white/20 bg-[#080B11] px-2.5 py-1 font-mono text-xs text-slate-200">
                    <Clock className="h-3.5 w-3.5 text-[#FFE600]" />
                    <span>{config.igResponseTime}</span>
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  ติดตามข่าวสาร ภาพบรรยากาศกิจกรรม รีแคปโครงการ และทักข้อความ DM
                  สอบถามข้อมูลทั่วไปได้ตลอดเวลา
                </p>
              </div>

              <div className="mt-4 pt-3.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-xs text-slate-400">
                  ระยะเวลาตอบกลับ:{" "}
                  <strong className="text-white">{config.igResponseTime}</strong>
                </span>

                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={() => copyText(config.igHandle, "ig-handle")}
                    aria-label="คัดลอกชื่อ Instagram"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-white/20 bg-[#080B11] text-slate-300 hover:border-[#FFE600] hover:text-[#FFE600] active:scale-[0.95] transition-all duration-150"
                  >
                    {copiedId === "ig-handle" ? (
                      <Check className="h-4 w-4 text-[#FFE600] animate-copy-pop" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>

                  <a
                    href={config.igUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center justify-center gap-2 bg-[#FFE600] px-3.5 py-2 text-xs font-bold text-[#080B11] hover:bg-white active:scale-[0.98] transition-all duration-150"
                  >
                    <span>เปิด Instagram</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* 3. Facebook : SCIstudentPSU */}
            <div className="group/tile relative flex flex-col justify-between p-5 sm:p-7 hover:bg-[#111A2B] transition-colors duration-200">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-[2px] bg-[#FFE600] origin-left scale-x-0 group-hover/tile:scale-x-100 transition-transform duration-300 ease-out"
              />
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-white/20 bg-[#080B11] text-[#FFE600]">
                      <Share2 className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] text-slate-400">
                        PRIORITY 03 · FB PAGE
                      </p>
                      <h3 className="font-display text-lg sm:text-xl font-bold text-white break-all">
                        {config.fbName}
                      </h3>
                    </div>
                  </div>

                  <span className="inline-flex w-fit items-center gap-1.5 border border-white/20 bg-[#080B11] px-2.5 py-1 font-mono text-xs text-slate-200">
                    <Clock className="h-3.5 w-3.5 text-[#FFE600]" />
                    <span>{config.fbResponseTime}</span>
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  ประกาศอย่างเป็นทางการ กำหนดการโครงการ เอกสารประชาสัมพันธ์
                  และติดต่อประสานงานผ่าน Inbox เพจ
                </p>
              </div>

              <div className="mt-4 pt-3.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-xs text-slate-400">
                  ระยะเวลาตอบกลับ:{" "}
                  <strong className="text-white">{config.fbResponseTime}</strong>
                </span>

                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={() => copyText(config.fbName, "fb-name")}
                    aria-label="คัดลอกชื่อ Facebook"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-white/20 bg-[#080B11] text-slate-300 hover:border-[#FFE600] hover:text-[#FFE600] active:scale-[0.95] transition-all duration-150"
                  >
                    {copiedId === "fb-name" ? (
                      <Check className="h-4 w-4 text-[#FFE600] animate-copy-pop" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>

                  <a
                    href={config.fbUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center justify-center gap-2 bg-[#FFE600] px-3.5 py-2 text-xs font-bold text-[#080B11] hover:bg-white active:scale-[0.98] transition-all duration-150"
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
        <div className="pt-6 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/assets/logo-text-white.svg"
              alt="SAMO SCI PSU"
              className="h-8 w-auto object-contain shrink-0"
            />
            <div className="text-xs text-slate-400 min-w-0">
              <p className="text-white font-medium">
                SAMO SCI 69 · คณะวิทยาศาสตร์ ม.อ.
              </p>
              <p className="mt-0.5">
                สโมสรนักศึกษาคณะวิทยาศาสตร์ มหาวิทยาลัยสงขลานครินทร์ วิทยาเขตหาดใหญ่
              </p>
            </div>
          </div>

          <Link
            href="/admin"
            className="group inline-flex shrink-0 items-center gap-2 border border-white/20 bg-[#0D131F] px-4 py-2 font-mono text-xs text-slate-200 hover:border-[#FFE600] hover:text-[#FFE600] active:scale-[0.98] transition-all duration-150"
          >
            <ShieldCheck className="h-4 w-4 text-[#FFE600] transition-transform duration-200 group-hover:scale-110" />
            <span>ระบบหลังบ้าน (Admin)</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
