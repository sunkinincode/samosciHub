"use client";

import React, { useState } from "react";
import { Menu, X } from "lucide-react";

export interface EditorialNavItem {
  id: string;
  href: string;
  label: string;
  shortCode: string;
}

export const NAV_ITEMS: EditorialNavItem[] = [
  { id: "top", href: "#top", label: "หน้าแรก", shortCode: "01" },
  { id: "about", href: "#about", label: "เราคือใคร", shortCode: "02" },
  { id: "members", href: "#members", label: "ทำเนียบสโมสรฯ", shortCode: "03" },
  { id: "services", href: "#services", label: "เว็บไซต์บริการ", shortCode: "04" },
  { id: "contact", href: "#contact", label: "ช่องทางติดต่อ", shortCode: "05" },
];

interface NavbarProps {
  activeSectionId: string;
  scrollProgress: number;
  visible: boolean;
  onNavigate: (href: string) => void;
}

export function Navbar({
  activeSectionId,
  scrollProgress,
  visible,
  onNavigate,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const clampedProgress = Math.max(0, Math.min(100, scrollProgress));
  const activeItem =
    NAV_ITEMS.find((item) => item.id === activeSectionId) || NAV_ITEMS[0];

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(href);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 border-b border-white/15 bg-[#080B11]/95 backdrop-blur-md transition-[transform,opacity] duration-300 ${
        visible
          ? "translate-y-0 opacity-100 pointer-events-auto"
          : "md:-translate-y-full md:opacity-0 md:pointer-events-none translate-y-0 opacity-100"
      }`}
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="flex h-14 sm:h-16 items-center justify-between gap-4">
          <a
            href="#top"
            onClick={(e) => handleNavClick(e, "#top")}
            className="flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFE600]"
          >
            <img
              src="/assets/logo-text-white.svg"
              alt="สโมสรนักศึกษาคณะวิทยาศาสตร์ ม.อ."
              className="h-7 sm:h-8 w-auto object-contain"
            />
          </a>

          <nav
            aria-label="เมนูหลัก"
            className="hidden md:flex items-center gap-5 lg:gap-7"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = item.id === activeSectionId;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className={`relative py-1 font-mono text-xs tracking-wide transition-colors duration-150 ${
                    isActive
                      ? "text-[#FFE600] font-bold"
                      : "text-slate-300 hover:text-[#FFE600]"
                  }`}
                >
                  <span
                    className={`mr-1.5 ${
                      isActive ? "text-[#FFE600]" : "text-slate-500"
                    }`}
                  >
                    {isActive ? "▸" : item.shortCode}
                  </span>
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <span className="hidden md:inline-block border border-white/15 bg-[#0D131F] px-2.5 py-1 font-mono text-xs text-slate-300">
              {activeItem.shortCode} / 05 · SAMO SCI 69
            </span>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "ปิดเมนู" : "เปิดเมนู"}
              className="md:hidden inline-flex items-center justify-center border border-white/20 bg-[#0D131F] p-2 text-white hover:border-[#FFE600] active:scale-95 transition-all"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 2px GPU Scroll Progress Hairline */}
      <div className="h-[2px] w-full bg-white/10 overflow-hidden">
        <div
          className="h-full w-full bg-[#FFE600] origin-left transition-transform duration-75"
          style={{
            transform: `scaleX(${(clampedProgress / 100).toFixed(4)})`,
          }}
        />
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-white/15 bg-[#080B11]">
          <div className="px-4 py-4 space-y-1">
            {NAV_ITEMS.map((item) => {
              const isActive = item.id === activeSectionId;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className={`flex items-center justify-between px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[#FFE600] text-[#080B11] font-bold"
                      : "text-slate-200 hover:bg-[#0D131F] hover:text-[#FFE600]"
                  }`}
                >
                  <span>
                    {item.shortCode} · {item.label}
                  </span>
                  {isActive && <span className="font-mono text-xs">ACTIVE</span>}
                </a>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
