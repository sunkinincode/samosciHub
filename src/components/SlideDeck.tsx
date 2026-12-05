"use client";

import React, { useCallback, useEffect, useState } from "react";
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

export function SlideDeck({ config, members, services }: SlideDeckProps) {
  const [showIntro, setShowIntro] = useState(true);
  const [introRunKey, setIntroRunKey] = useState(0);
  const [activeSectionId, setActiveSectionId] = useState<string>("top");
  const [scrollProgress, setScrollProgress] = useState(0);

  // Opening full-screen SAMO SCI 69 Logo zoom & fade animation
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) {
      setShowIntro(false);
      return;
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
    setIntroRunKey((prev) => prev + 1);
  }, []);

  return (
    <div className="min-h-screen w-full bg-[var(--bg-paper)] text-[var(--ink-primary)]">
      {showIntro && (
        <IntroOverlay runKey={introRunKey} onSkip={() => setShowIntro(false)} />
      )}

      <Navbar
        activeSectionId={activeSectionId}
        scrollProgress={scrollProgress}
        onNavigate={scrollToSection}
      />

      <main>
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
    </div>
  );
}
