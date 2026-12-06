"use client";

import React from "react";
import { Search } from "lucide-react";

interface MinimapSection {
  id: string;
  href: string;
  index: string;
  label: string;
}

const MINIMAP_SECTIONS: MinimapSection[] = [
  { id: "top", href: "#top", index: "01", label: "หน้าแรก" },
  { id: "about", href: "#about", index: "02", label: "เราคือใคร" },
  { id: "members", href: "#members", index: "03", label: "ทำเนียบฯ" },
  { id: "services", href: "#services", index: "04", label: "บริการ" },
  { id: "contact", href: "#contact", index: "05", label: "ติดต่อ" },
];

function renderWireframe(id: string, isActive: boolean) {
  const strong = isActive ? "bg-[#FFE600]/80" : "bg-white/30";
  const soft = isActive ? "bg-[#FFE600]/35" : "bg-white/15";

  switch (id) {
    case "top":
      return (
        <div className="mt-1 flex items-center gap-1" aria-hidden="true">
          <div className="flex-1 space-y-0.5">
            <span className={`block h-[2px] w-full ${strong}`} />
            <span className={`block h-[2px] w-2/3 ${soft}`} />
          </div>
          <span
            className={`block h-2.5 w-3 border ${
              isActive ? "border-[#FFE600]/70" : "border-white/25"
            }`}
          />
        </div>
      );
    case "about":
      return (
        <div className="mt-1 grid grid-cols-2 gap-0.5" aria-hidden="true">
          <span className={`block h-2 ${strong}`} />
          <span className={`block h-2 ${soft}`} />
        </div>
      );
    case "members":
      return (
        <div className="mt-1 grid grid-cols-4 gap-0.5" aria-hidden="true">
          <span className={`block h-2.5 ${strong}`} />
          <span className={`block h-2.5 ${soft}`} />
          <span className={`block h-2.5 ${soft}`} />
          <span className={`block h-2.5 ${soft}`} />
        </div>
      );
    case "services":
      return (
        <div className="mt-1 grid grid-cols-3 gap-0.5" aria-hidden="true">
          <span className={`block h-2 ${strong}`} />
          <span className={`block h-2 ${soft}`} />
          <span className={`block h-2 ${soft}`} />
        </div>
      );
    default:
      return (
        <div className="mt-1 grid grid-cols-2 gap-0.5" aria-hidden="true">
          <span className={`block h-2 ${strong}`} />
          <span className={`block h-2 ${soft}`} />
        </div>
      );
  }
}

interface ScrollMinimapProps {
  activeSectionId: string;
  scrollProgress: number;
  onNavigate: (href: string) => void;
  onOpenCommand: () => void;
}

/**
 * Compact desktop-only live wireframe scroll minimap pinned top-right,
 * with direct chapter jumps and a quick Ctrl+K command palette trigger.
 */
export function ScrollMinimap({
  activeSectionId,
  scrollProgress,
  onNavigate,
  onOpenCommand,
}: ScrollMinimapProps) {
  const clamped = Math.max(0, Math.min(100, scrollProgress));

  return (
    <aside
      aria-label="แผนที่ย่อส่วนของหน้าเว็บ"
      className="hidden xl:flex flex-col fixed top-20 right-5 z-30 w-[96px] border border-white/15 bg-[#080B11]/[0.86] backdrop-blur-md text-white shadow-[0_12px_32px_rgba(8,11,17,0.28)] select-none"
    >
      {/* Header Telemetry */}
      <div className="border-b border-white/10 px-2 py-1.5 flex items-center justify-between font-mono text-[9px] tracking-wider">
        <span className="text-slate-400">MAP</span>
        <span className="tabular-nums font-bold text-[var(--accent)]">
          {Math.round(clamped)}%
        </span>
      </div>

      {/* 5 Miniature Wireframe Strips */}
      <div className="relative p-1.5 space-y-1">
        {MINIMAP_SECTIONS.map((sec) => {
          const isActive = sec.id === activeSectionId;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => onNavigate(sec.href)}
              aria-current={isActive ? "location" : undefined}
              title={`ไปยัง ${sec.label}`}
              className={`w-full text-left px-1.5 py-1.5 border transition-colors duration-150 ${
                isActive
                  ? "border-[#FFE600]/60 bg-[#FFE600]/10 text-[var(--accent)]"
                  : "border-white/10 bg-white/[0.02] text-slate-400 hover:border-white/30 hover:text-white"
              }`}
            >
              <div className="flex items-center justify-between gap-1 font-mono text-[8px] leading-none">
                <span className="font-bold">{sec.index}</span>
                <span className="font-display truncate">{sec.label}</span>
              </div>
              {renderWireframe(sec.id, isActive)}
            </button>
          );
        })}
      </div>

      {/* GPU Bottom Progress Hairline */}
      <div className="h-[2px] w-full bg-white/10 overflow-hidden">
        <div
          className="h-full w-full origin-left bg-[var(--accent)] transition-transform duration-75"
          style={{ transform: `scaleX(${(clamped / 100).toFixed(4)})` }}
        />
      </div>

      {/* Command Palette Trigger */}
      <button
        type="button"
        onClick={onOpenCommand}
        aria-label="เปิดค้นหาด่วน (Ctrl+K)"
        className="border-t border-white/10 px-2 py-1.5 flex items-center justify-between font-mono text-[9px] text-slate-300 hover:bg-[var(--accent)] hover:text-[var(--ink-primary)] transition-colors duration-150"
      >
        <span className="inline-flex items-center gap-1 font-display font-medium">
          <Search className="h-2.5 w-2.5" />
          <span>ค้นหา</span>
        </span>
        <span className="opacity-75">Ctrl+K</span>
      </button>
    </aside>
  );
}
