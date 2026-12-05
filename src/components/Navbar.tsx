"use client";

import React, { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

export interface EditorialNavItem {
  id: string;
  href: string;
  label: string;
}

export const NAV_ITEMS: EditorialNavItem[] = [
  { id: "top", href: "#top", label: "หน้าแรก" },
  { id: "about", href: "#about", label: "เราคือใคร" },
  { id: "members", href: "#members", label: "ทำเนียบสโมสรฯ" },
  { id: "services", href: "#services", label: "เว็บไซต์บริการ" },
  { id: "contact", href: "#contact", label: "ช่องทางติดต่อ" },
];

interface NavbarProps {
  activeSectionId: string;
  scrollProgress: number;
  onNavigate: (href: string) => void;
}

export function Navbar({
  activeSectionId,
  scrollProgress,
  onNavigate,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const clampedProgress = Math.max(0, Math.min(100, scrollProgress));
  const isDarkSection =
    activeSectionId === "about" ||
    activeSectionId === "services" ||
    activeSectionId === "contact";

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
      className={`fixed top-0 inset-x-0 z-40 border-b backdrop-blur-md transition-[background-color,border-color,color] duration-300 ${
        isDarkSection
          ? "border-[var(--border-dark)] bg-[var(--bg-ink)]/95 text-[var(--ink-on-dark)]"
          : "border-[var(--border-light)] bg-[var(--bg-paper)]/95 text-[var(--ink-primary)]"
      }`}
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="flex h-16 items-center justify-between gap-6">
          <a
            href="#top"
            onClick={(e) => handleNavClick(e, "#top")}
            className="flex items-center shrink-0"
          >
            <img
              src={
                isDarkSection
                  ? "/assets/logo-text-white.svg"
                  : "/assets/logo-text.svg"
              }
              alt="สโมสรนักศึกษาคณะวิทยาศาสตร์ ม.อ."
              className="h-8 sm:h-9 w-auto object-contain"
            />
          </a>

          <nav
            aria-label="เมนูหลัก"
            className="hidden md:flex items-center gap-7 lg:gap-9"
          >
            {NAV_ITEMS.filter((item) => item.id !== "top").map((item) => {
              const isActive = item.id === activeSectionId;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className={`relative py-1.5 font-display text-sm transition-colors duration-150 ${
                    isDarkSection
                      ? isActive
                        ? "font-semibold text-[var(--accent)]"
                        : "font-medium text-slate-300 hover:text-white"
                      : isActive
                        ? "font-semibold text-[var(--ink-primary)]"
                        : "font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 -bottom-[1px] h-[2px] ${
                        isDarkSection
                          ? "bg-[var(--accent)]"
                          : "bg-[var(--ink-primary)]"
                      }`}
                    />
                  )}
                </a>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "ปิดเมนู" : "เปิดเมนู"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            className={`md:hidden inline-flex h-11 w-11 items-center justify-center border active:scale-95 transition-[transform,border-color,background-color] duration-150 ${
              isDarkSection
                ? "border-[var(--border-dark)] bg-[var(--bg-surface)] text-white hover:border-[var(--accent)]"
                : "border-[var(--border-light)] bg-[var(--bg-card)] text-[var(--ink-primary)] hover:border-[var(--ink-primary)]"
            }`}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* 2px GPU Scroll Progress Hairline */}
      <div
        className={`h-[2px] w-full overflow-hidden ${
          isDarkSection ? "bg-white/10" : "bg-black/[0.06]"
        }`}
      >
        <div
          className="h-full w-full bg-[var(--accent)] origin-left transition-transform duration-75"
          style={{
            transform: `scaleX(${(clampedProgress / 100).toFixed(4)})`,
          }}
        />
      </div>

      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className={`md:hidden border-t ${
            isDarkSection
              ? "border-[var(--border-dark)] bg-[var(--bg-ink)]"
              : "border-[var(--border-light)] bg-[var(--bg-card)]"
          }`}
        >
          <div className="px-5 py-4 space-y-1">
            {NAV_ITEMS.map((item) => {
              const isActive = item.id === activeSectionId;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "location" : undefined}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className={`flex items-center justify-between px-3 py-2.5 font-display text-sm transition-colors duration-150 ${
                    isActive
                      ? "bg-[var(--accent)] text-[var(--ink-primary)] font-semibold"
                      : isDarkSection
                        ? "text-slate-200 hover:bg-[var(--bg-surface)]"
                        : "text-[var(--ink-primary)] hover:bg-[var(--bg-paper)]"
                  }`}
                >
                  <span>{item.label}</span>
                </a>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
