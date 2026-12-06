"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Plus, X } from "lucide-react";
import { ServiceWebsite, SiteConfig } from "@/types/hub";

interface ClubReadmeDrawerProps {
  config: SiteConfig;
  services: ServiceWebsite[];
  onNavigate: (href: string) => void;
}

function getServiceStatusLabel(status: ServiceWebsite["status"]) {
  switch (status) {
    case "active":
      return "พร้อมใช้งาน";
    case "coming_soon":
      return "เร็ว ๆ นี้";
    case "maintenance":
      return "ปิดปรับปรุง";
  }
}

/**
 * Floating "+ README 69" bottom-left trigger and full-height architectural README drawer
 * summarizing club identity, quick online services ledger, and fast contact channels.
 */
export function ClubReadmeDrawer({
  config,
  services,
  onNavigate,
}: ClubReadmeDrawerProps) {
  const [open, setOpen] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const triggerBtnRef = useRef<HTMLButtonElement | null>(null);

  const quickServices = useMemo(() => {
    const activeFirst = services.filter((s) => s.status !== "maintenance");
    return (activeFirst.length > 0 ? activeFirst : services).slice(0, 5);
  }, [services]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      triggerBtnRef.current?.focus();
    };
  }, [open]);

  const jumpTo = (href: string) => {
    setOpen(false);
    window.setTimeout(() => onNavigate(href), 60);
  };

  return (
    <>
      {/* Persistent Bottom-Left "+ README 69" Trigger (Symmetrical opposite Back-to-Top) */}
      <button
        ref={triggerBtnRef}
        type="button"
        data-magnetic="true"
        onClick={() => setOpen(true)}
        aria-label="เปิด README 69 สรุปข้อมูลสโมสรนักศึกษา"
        aria-expanded={open}
        aria-controls="club-readme-drawer"
        className="group fixed bottom-6 left-5 z-30 inline-flex h-11 items-center border border-[#080B11] bg-[var(--bg-ink)] text-white hover:border-[var(--accent)] active:scale-[0.97] transition-[transform,border-color] duration-150 shadow-[0_8px_24px_rgba(8,11,17,0.22)]"
      >
        <span className="flex h-full w-11 items-center justify-center bg-[var(--accent)] text-[var(--ink-primary)] transition-transform duration-200 group-hover:bg-white">
          <Plus className="h-4 w-4 transition-transform duration-200 group-hover:rotate-90" />
        </span>
        <span className="hidden sm:inline px-3 font-mono text-[11px] font-semibold tracking-[0.14em] text-white group-hover:text-[var(--accent)] transition-colors duration-150">
          README 69
        </span>
      </button>

      {/* Full-Height Tactile Editorial Reader Drawer */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          id="club-readme-drawer"
          aria-label="README.md // SAMO SCI 69"
        >
          {/* Backdrop */}
          <div
            onClick={() => setOpen(false)}
            className="fixed inset-0 bg-[#080B11]/65 backdrop-blur-[2px] animate-modal-backdrop"
          />

          {/* Panel */}
          <aside className="relative z-10 ml-auto flex h-full w-full max-w-lg flex-col border-l border-[#080B11]/20 bg-[#ECECE6] text-[var(--ink-primary)] shadow-2xl animate-drawer-in">
            {/* Header Bar */}
            <div className="flex items-center justify-between gap-4 border-b border-[#080B11]/15 bg-[#E4E4DC] px-5 sm:px-7 py-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="h-2.5 w-2.5 shrink-0 bg-[var(--accent)] border border-[#080B11]" />
                <span className="font-mono text-xs font-bold tracking-[0.12em] text-[var(--ink-primary)] truncate">
                  README.md // SAMO SCI 69
                </span>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label="ปิดหน้าต่าง README 69"
                className="inline-flex h-9 items-center gap-1.5 border border-[#080B11]/25 bg-white px-3 font-mono text-[11px] font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-ink)] hover:text-[var(--accent)] hover:border-[var(--bg-ink)] transition-colors duration-150 shrink-0"
              >
                <X className="h-3.5 w-3.5" />
                <span>ปิด [ESC]</span>
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-6 space-y-7 select-text">
              {/* Chapter 001: Who We Are & Mission */}
              <section className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#080B11]/70">
                    001 / เราคือใคร &amp; พันธกิจ
                  </span>
                  <button
                    type="button"
                    onClick={() => jumpTo("#about")}
                    className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[var(--ink-primary)] underline underline-offset-4 hover:text-black"
                  >
                    <span>ไปที่ส่วนนี้</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                </div>

                <h3 className="font-display text-lg font-bold text-[var(--ink-primary)] leading-snug">
                  {config.whoWeAreSubtitle}
                </h3>

                <p className="text-sm text-[#334155] leading-relaxed">
                  {config.whoWeAreDescription}
                </p>
              </section>

              {/* Chapter 002: Quick Online Services (ASCII Ledger) */}
              <section className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#080B11]/70">
                    002 / บริการออนไลน์ด่วน (ASCII LEDGER)
                  </span>
                  <button
                    type="button"
                    onClick={() => jumpTo("#services")}
                    className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[var(--ink-primary)] underline underline-offset-4 hover:text-black"
                  >
                    <span>ดูทั้งหมด</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                </div>

                <div className="border-y border-dashed border-[#080B11]/30 bg-[#F4F4F0]/80 px-4 py-3 space-y-2.5">
                  <div className="flex items-center justify-between font-mono text-[10px] tracking-wider text-[#080B11]/55">
                    <span>SERVICE_CATALOG</span>
                    <span>STATUS</span>
                  </div>

                  {quickServices.map((srv, idx) => {
                    const isActive = srv.status === "active" && srv.url;
                    const rowInner = (
                      <>
                        <span className="font-mono text-[11px] font-bold text-[#080B11]/55 shrink-0">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="font-display text-xs sm:text-sm font-semibold text-[var(--ink-primary)] truncate">
                          {srv.title}
                        </span>
                        <span className="flex-1 min-w-[16px] border-b border-dotted border-[#080B11]/30" />
                        <span
                          className={`shrink-0 px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                            srv.status === "active"
                              ? "bg-[var(--bg-ink)] text-[var(--accent)]"
                              : "bg-[#080B11]/10 text-[#080B11]/75"
                          }`}
                        >
                          {getServiceStatusLabel(srv.status)}
                        </span>
                      </>
                    );

                    return isActive ? (
                      <a
                        key={srv.id}
                        href={srv.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-baseline gap-2 py-1 hover:bg-[#FFE600]/35 px-1 -mx-1 transition-colors duration-150"
                      >
                        {rowInner}
                      </a>
                    ) : (
                      <button
                        key={srv.id}
                        type="button"
                        onClick={() => jumpTo("#services")}
                        className="group w-full flex items-baseline gap-2 py-1 hover:bg-[#FFE600]/35 px-1 -mx-1 text-left transition-colors duration-150"
                      >
                        {rowInner}
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Chapter 003: Fast Contact Channels */}
              <section className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#080B11]/70">
                    003 / ช่องทางติดต่อเร็วที่สุด
                  </span>
                </div>

                <div className="border border-[#080B11]/15 bg-white p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[var(--ink-primary)]">
                      LINE : {config.lineTitle}
                    </span>
                    <span className="bg-[var(--accent)] px-2 py-0.5 font-display text-[11px] font-semibold text-[var(--ink-primary)]">
                      {config.lineResponseTime}
                    </span>
                  </div>

                  <div className="border-t border-dashed border-[#080B11]/20 pt-2.5 space-y-1.5 font-mono text-xs text-[#334155]">
                    <p>IG: {config.igHandle}</p>
                    <p>FB: {config.fbName}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => jumpTo("#contact")}
                    className="w-full inline-flex items-center justify-center gap-2 bg-[var(--bg-ink)] px-4 py-2.5 font-display text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--ink-primary)] transition-colors duration-150"
                  >
                    <span>ไปยังช่องทางติดต่อสโมสรฯ</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </section>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
