"use client";

import React, { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";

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
  const isScrolled = clampedProgress > 1;
  const isDarkSection =
    activeSectionId === "about" || activeSectionId === "services";

  const centerItems = NAV_ITEMS.filter(
    (item) => item.id !== "top" && item.id !== "contact"
  );
  const isContactActive = activeSectionId === "contact";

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
      className={`fixed top-0 inset-x-0 z-40 border-b backdrop-blur-md transition-[background-color,border-color,color,box-shadow] duration-300 ${
        isDarkSection
          ? `border-[var(--border-dark)] bg-[var(--bg-ink)]/95 text-[var(--ink-on-dark)] ${
              isScrolled ? "shadow-[0_8px_28px_rgba(0,0,0,0.4)]" : ""
            }`
          : `border-[var(--border-light)] bg-[var(--bg-paper)]/95 text-[var(--ink-primary)] ${
              isScrolled ? "shadow-[0_4px_20px_rgba(8,11,17,0.06)]" : ""
            }`
      }`}
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="flex h-16 items-center justify-between md:grid md:grid-cols-[auto_1fr_auto] md:gap-6">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => handleNavClick(e, "#top")}
            className="flex items-center shrink-0 hover:opacity-80 transition-opacity duration-150"
          >
            <img
              src={
                isDarkSection
                  ? "/assets/logo-text-white.svg"
                  : "/assets/logo-text.svg"
              }
              alt="สโมสรนักศึกษาคณะวิทยาศาสตร์ ม.อ."
              className="h-9 sm:h-10 w-auto object-contain"
            />
          </a>

          {/* Zone 2: Centered Chapter Navigation */}
          <nav
            aria-label="เมนูหลัก"
            className="hidden md:flex items-center justify-center gap-8 lg:gap-11"
          >
            {centerItems.map((item) => {
              const isActive = item.id === activeSectionId;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className={`group relative py-2 font-display text-sm transition-colors duration-150 ${
                    isDarkSection
                      ? isActive
                        ? "font-semibold text-[var(--accent)]"
                        : "font-medium text-slate-300 hover:text-white"
                      : isActive
                        ? "font-semibold text-[var(--ink-primary)]"
                        : "font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left transition-transform duration-200 ease-out ${
                      isDarkSection
                        ? "bg-[var(--accent)]"
                        : "bg-[var(--ink-primary)]"
                    } ${
                      isActive
                        ? "scale-x-100"
                        : "scale-x-0 group-hover:scale-x-100"
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Primary Contact Action (Desktop) & Drawer Toggle (Mobile) */}
          <div className="flex items-center justify-end">
            <a
              href="#contact"
              aria-current={isContactActive ? "page" : undefined}
              onClick={(e) => handleNavClick(e, "#contact")}
              className={`group hidden md:inline-flex items-center gap-1.5 px-4 py-2 font-display text-xs sm:text-sm font-semibold active:scale-[0.98] transition-[transform,background-color,color,border-color] duration-150 ${
                isDarkSection
                  ? "bg-[var(--accent)] text-[var(--ink-primary)] hover:bg-white"
                  : isContactActive
                    ? "bg-[var(--accent)] text-[var(--ink-primary)] border border-[var(--ink-primary)]"
                    : "bg-[var(--bg-ink)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--ink-primary)]"
              }`}
            >
              <span>ติดต่อสโมสรฯ</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>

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

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className={`md:hidden border-t ${
            isDarkSection
              ? "border-[var(--border-dark)] bg-[var(--bg-ink)]"
              : "border-[var(--border-light)] bg-[var(--bg-card)]"
          }`}
        >
          <div className="px-5 py-4 space-y-1.5">
            {NAV_ITEMS.filter((item) => item.id !== "contact").map((item) => {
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

            <div
              className={`pt-2 border-t ${
                isDarkSection
                  ? "border-[var(--border-dark)]"
                  : "border-[var(--border-light)]"
              }`}
            >
              <a
                href="#contact"
                aria-current={isContactActive ? "location" : undefined}
                onClick={(e) => handleNavClick(e, "#contact")}
                className="flex items-center justify-between bg-[var(--accent)] px-3 py-2.5 font-display text-sm font-semibold text-[var(--ink-primary)]"
              >
                <span>ติดต่อสโมสรฯ</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
