"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";
import { ContactSection } from "@/components/ContactSection";
import {
  CoverSlide,
  IntroOverlay,
  WhoWeAreSlide,
} from "@/components/HeroAboutSection";
import { MembersSection } from "@/components/MembersSection";
import { NAV_ITEMS, Navbar } from "@/components/Navbar";
import { ServicesSection } from "@/components/ServicesSection";
import { Member, ServiceWebsite, SiteConfig } from "@/types/hub";

interface SlideDeckProps {
  config: SiteConfig;
  members: Member[];
  services: ServiceWebsite[];
}

const INTRO_SEEN_KEY = "samosci_intro_seen";

export function SlideDeck({ config, members, services }: SlideDeckProps) {
  const [showIntro, setShowIntro] = useState(false);
  const [introRunKey, setIntroRunKey] = useState(0);
  const [activeSectionId, setActiveSectionId] = useState<string>("top");
  const [scrollProgress, setScrollProgress] = useState(0);
  const manualReplayRef = useRef(false);

  // Opening full-screen SAMO SCI 69 Logo zoom & fade animation (once per session unless replayed)
  useEffect(() => {
    const isManualReplay = manualReplayRef.current;
    manualReplayRef.current = false;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced && !isManualReplay) {
      setShowIntro(false);
      return;
    }

    if (!isManualReplay) {
      try {
        if (window.sessionStorage.getItem(INTRO_SEEN_KEY) === "1") {
          return;
        }
        window.sessionStorage.setItem(INTRO_SEEN_KEY, "1");
      } catch {
        // ignore storage errors
      }
    }

    setShowIntro(true);
    const timer = window.setTimeout(() => {
      setShowIntro(false);
    }, 2350);

    return () => window.clearTimeout(timer);
  }, [introRunKey]);

  // Scroll progress tracking via requestAnimationFrame
  useEffect(() => {
    let rafId = 0;

    const updateScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      setScrollProgress(Math.max(0, Math.min(100, pct)));
      rafId = 0;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Section tracking via IntersectionObserver
  useEffect(() => {
    const ids = NAV_ITEMS.map((item) => item.id);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSectionId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-20% 0px -45% 0px",
        threshold: [0.05, 0.25, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const scrollToSection = useCallback((href: string) => {
    const el = document.querySelector(href);
    if (!el) return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    el.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" });
  }, []);

  const handleReplayIntro = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    manualReplayRef.current = true;
    setIntroRunKey((prev) => prev + 1);
  }, []);

  return (
    <div className="min-h-screen w-full bg-[var(--bg-paper)] text-[var(--ink-primary)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:bg-[var(--accent)] focus:px-4 focus:py-2.5 focus:font-display focus:text-xs focus:font-bold focus:text-[var(--ink-primary)]"
      >
        ข้ามไปยังเนื้อหาหลัก
      </a>

      {showIntro && (
        <IntroOverlay runKey={introRunKey} onSkip={() => setShowIntro(false)} />
      )}

      <Navbar
        activeSectionId={activeSectionId}
        scrollProgress={scrollProgress}
        onNavigate={scrollToSection}
      />

      <main id="main-content">
        <CoverSlide
          config={config}
          introDone={!showIntro}
          onSelectSection={scrollToSection}
          onReplayIntro={handleReplayIntro}
        />

        <WhoWeAreSlide config={config} />

        <MembersSection members={members} />

        <ServicesSection services={services} />
      </main>

      <ContactSection config={config} />

      {/* Back-to-Top Architectural Button */}
      <button
        type="button"
        onClick={() => scrollToSection("#top")}
        aria-label="กลับขึ้นด้านบน"
        aria-hidden={scrollProgress <= 18}
        tabIndex={scrollProgress > 18 ? 0 : -1}
        className={`fixed bottom-6 right-5 z-30 flex h-11 w-11 items-center justify-center border border-[var(--ink-primary)] bg-[var(--accent)] text-[var(--ink-primary)] hover:bg-[var(--bg-ink)] hover:text-[var(--accent)] hover:border-[var(--accent)] active:scale-95 transition-[transform,opacity,background-color,color,border-color] duration-200 ${
          scrollProgress > 18
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-3 pointer-events-none"
        }`}
      >
        <ArrowUp className="h-4 w-4" />
      </button>
    </div>
  );
}
