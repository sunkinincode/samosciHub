"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Compass, Pause, Play } from "lucide-react";
import { CadScrambleText } from "@/components/CadPrimitives";

export interface PlazaLandmark {
  id: string;
  code: string;
  shortLabel: string;
  title: string;
  description: string;
  x: number;
  y: number;
}

export const PLAZA_LANDMARKS: PlazaLandmark[] = [
  {
    id: "pumpkin",
    code: "01",
    shortLabel: "ตึกฟักทอง",
    title: "ตึกฟักทอง (ลานแปดเหลี่ยม)",
    description:
      "แลนด์มาร์กหัวใจหลักของชาววิทยาศาสตร์ ม.อ. พื้นที่รวมตัว กิจกรรมต้อนรับน้องใหม่ และนิทรรศการประจำปี",
    x: 49.5,
    y: 53,
  },
  {
    id: "academic",
    code: "02",
    shortLabel: "กลุ่มอาคารเรียน",
    title: "กลุ่มอาคารเรียนและห้องปฏิบัติการ",
    description:
      "ศูนย์กลางการเรียนการสอน ห้องบรรยาย และแล็บวิจัยวิทยาศาสตร์หลากหลายสาขา",
    x: 64,
    y: 13,
  },
  {
    id: "activity",
    code: "03",
    shortLabel: "โซนกิจกรรม & ภาควิชา",
    title: "โซนอาคารภาควิชาและกิจกรรมนักศึกษา",
    description:
      "พื้นที่ประสานงานโครงการ ชมรม และสโมสรนักศึกษาในการขับเคลื่อนสวัสดิการนักศึกษา",
    x: 80,
    y: 52,
  },
  {
    id: "plaza",
    code: "04",
    shortLabel: "สะพานและลานหน้าคณะ",
    title: "ลานหน้าคณะและสะพานข้ามสระ",
    description:
      "พื้นที่พักผ่อน เส้นทางเชื่อมสู่อาคารศูนย์วิทยาศาสตร์ และจุดนัดพบของนักศึกษาทุกชั้นปี",
    x: 50,
    y: 86,
  },
];

interface PlazaBlueprintMapProps {
  activeId: string;
  onSelect: (id: string) => void;
}

export function PlazaBlueprintMap({
  activeId,
  onSelect,
}: PlazaBlueprintMapProps) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [autoTour, setAutoTour] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  const activeIndex = Math.max(
    0,
    PLAZA_LANDMARKS.findIndex((item) => item.id === activeId)
  );
  const activeLandmark = PLAZA_LANDMARKS[activeIndex] || PLAZA_LANDMARKS[0];

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setAutoTour(false);
    }
  }, []);

  useEffect(() => {
    if (!autoTour || isPaused) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      const nextIndex = (activeIndex + 1) % PLAZA_LANDMARKS.length;
      onSelect(PLAZA_LANDMARKS[nextIndex].id);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [autoTour, isPaused, activeIndex, onSelect]);

  const handleStep = useCallback(
    (delta: -1 | 1) => {
      const nextIndex =
        (activeIndex + delta + PLAZA_LANDMARKS.length) % PLAZA_LANDMARKS.length;
      onSelect(PLAZA_LANDMARKS[nextIndex].id);
    },
    [activeIndex, onSelect]
  );

  const handleMouseEnter = useCallback(() => {
    setIsPaused(true);
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = frameRef.current;
    if (!el) return;
    if (
      !window.matchMedia("(pointer: fine)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    const rotY = (nx * 7).toFixed(2);
    const rotX = (-ny * 6).toFixed(2);
    el.style.transform = `perspective(1100px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsPaused(false);
    const el = frameRef.current;
    if (!el) return;
    el.style.transform = "perspective(1100px) rotateX(0deg) rotateY(0deg)";
  }, []);

  return (
    <div
      ref={frameRef}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full border border-[var(--border-dark)] bg-[#06080D] transition-transform duration-300 ease-out will-change-transform"
    >
      {/* Architectural #FFE600 Corner Brackets */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-[1px] -left-[1px] z-20 h-3 w-3 border-t-2 border-l-2 border-[var(--accent)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-[1px] -right-[1px] z-20 h-3 w-3 border-t-2 border-r-2 border-[var(--accent)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[1px] -left-[1px] z-20 h-3 w-3 border-b-2 border-l-2 border-[var(--accent)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[1px] -right-[1px] z-20 h-3 w-3 border-b-2 border-r-2 border-[var(--accent)]"
      />

      {/* Top HUD Metadata Strip */}
      <div className="flex items-center justify-between gap-3 border-b border-[var(--border-dark)] bg-[var(--bg-surface)] px-3.5 py-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <Compass className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
          <span className="font-mono text-[11px] font-medium tracking-wider text-slate-300 truncate">
            SITE PLAN · FACULTY OF SCIENCE PSU
          </span>
          <span className="hidden sm:inline-flex items-center font-mono text-[10px] tabular-nums text-[#FFE600]/80 shrink-0">
            <CadScrambleText
              text={`X ${activeLandmark.x.toFixed(1)} · Y ${activeLandmark.y.toFixed(1)}`}
              triggerKey={activeLandmark.id}
              durationMs={340}
            />
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setAutoTour((prev) => !prev)}
            aria-pressed={autoTour}
            aria-label={autoTour ? "หยุดทัวร์อัตโนมัติ" : "เปิดทัวร์อัตโนมัติ"}
            className="inline-flex items-center gap-1 border border-[var(--border-dark)] bg-[var(--bg-ink)] px-2 py-0.5 font-mono text-[10px] text-slate-300 hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors duration-150"
          >
            {autoTour ? (
              <>
                <Pause className="h-2.5 w-2.5" />
                <span>หยุดทัวร์</span>
              </>
            ) : (
              <>
                <Play className="h-2.5 w-2.5" />
                <span>ทัวร์อัตโนมัติ</span>
              </>
            )}
          </button>

          <span className="shrink-0 bg-[var(--accent)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--ink-primary)]">
            <CadScrambleText
              text={activeLandmark.code}
              triggerKey={activeLandmark.id}
              durationMs={320}
            />
          </span>
        </div>
      </div>

      {/* Interactive Blueprint Viewport */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#06080D]">
        {autoTour && !isPaused && (
          <span
            key={activeLandmark.id}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 inset-x-0 z-20 h-[2px] bg-[var(--accent)] animate-tour-progress"
          />
        )}
        {/* Crisp White-on-Black Line Art Blended Cleanly into Dark Surface */}
        <img
          src="/assets/plaza-blueprint.png"
          alt="แบบสถาปัตยกรรมลานคณะวิทยาศาสตร์ มหาวิทยาลัยสงขลานครินทร์"
          loading="lazy"
          decoding="async"
          className="h-full w-full object-contain mix-blend-screen opacity-90 select-none pointer-events-none"
        />

        {/* Rotating CAD Radar Sweep Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
        >
          <div
            className="h-[140%] aspect-square rounded-full animate-cad-radar opacity-80"
            style={{
              background:
                "conic-gradient(from 0deg, rgba(255,230,0,0.14) 0deg, rgba(255,230,0,0.03) 40deg, transparent 70deg)",
            }}
          />
        </div>

        {/* Subtle Horizontal Blueprint Scan Sweep (GPU-only transform + opacity) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="h-full w-full animate-blueprint-scan">
            <div className="h-12 w-full border-t border-[#FFE600]/70 bg-gradient-to-b from-[#FFE600]/15 to-transparent" />
          </div>
        </div>

        {/* Active Landmark Crosshair Hairlines */}
        <span
          aria-hidden="true"
          style={{ top: `${activeLandmark.y}%` }}
          className="pointer-events-none absolute inset-x-0 h-[1px] bg-[#FFE600]/30 transition-[top] duration-300"
        />
        <span
          aria-hidden="true"
          style={{ left: `${activeLandmark.x}%` }}
          className="pointer-events-none absolute inset-y-0 w-[1px] bg-[#FFE600]/30 transition-[left] duration-300"
        />

        {/* Interactive Hotspot Pins */}
        {PLAZA_LANDMARKS.map((landmark) => {
          const isActive = landmark.id === activeLandmark.id;
          return (
            <button
              key={landmark.id}
              type="button"
              onClick={() => onSelect(landmark.id)}
              onMouseEnter={() => onSelect(landmark.id)}
              aria-label={`ดูข้อมูล ${landmark.title}`}
              aria-pressed={isActive}
              style={{ left: `${landmark.x}%`, top: `${landmark.y}%` }}
              className="group absolute -translate-x-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center focus-visible:z-30"
            >
              {isActive && (
                <>
                  <span
                    aria-hidden="true"
                    className="absolute h-5 w-5 border border-[var(--accent)] animate-hotspot-ping"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute h-7 w-7 border border-[#FFE600]/45 rotate-45 animate-pulse"
                  />
                </>
              )}
              <span
                className={`relative flex items-center justify-center border transition-[transform,background-color,border-color] duration-200 ${
                  isActive
                    ? "h-4 w-4 border-white bg-[var(--accent)] scale-110"
                    : "h-3 w-3 border-[var(--accent)] bg-[#080B11] group-hover:scale-125 group-hover:bg-[var(--accent)]"
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Bottom Live Zone Caption Bar */}
      <div className="border-t border-[var(--border-dark)] bg-[var(--bg-surface)] px-4 py-3.5">
        <div className="flex items-start justify-between gap-3">
          <div key={activeLandmark.id} className="min-w-0 space-y-1 animate-batch-swap">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold text-[var(--accent)]">
                {activeLandmark.code}
              </span>
              <h3 className="font-display text-sm sm:text-base font-bold text-white">
                {activeLandmark.title}
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-[var(--ink-on-dark-muted)] leading-relaxed">
              {activeLandmark.description}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 pt-0.5">
            <span className="font-mono text-[11px] tabular-nums text-slate-400">
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(PLAZA_LANDMARKS.length).padStart(2, "0")}
            </span>
            <div className="inline-flex border border-[var(--border-dark)] bg-[var(--bg-ink)] divide-x divide-[var(--border-dark)]">
              <button
                type="button"
                onClick={() => handleStep(-1)}
                aria-label="โซนก่อนหน้า"
                className="flex h-7 w-7 items-center justify-center text-slate-300 hover:bg-[var(--accent)] hover:text-[var(--ink-primary)] transition-colors duration-150"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleStep(1)}
                aria-label="โซนถัดไป"
                className="flex h-7 w-7 items-center justify-center text-slate-300 hover:bg-[var(--accent)] hover:text-[var(--ink-primary)] transition-colors duration-150"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
