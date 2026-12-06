"use client";

import React, { useEffect, useRef, useState } from "react";

interface ScrollRevealProps {
  children?: React.ReactNode;
  className?: string;
  delayMs?: number;
  direction?: "up" | "down" | "left" | "right" | "none";
  variant?: "fade-up" | "clip-up" | "line-x" | "shutter";
  once?: boolean;
}

export function ScrollReveal({
  children,
  className = "",
  delayMs = 0,
  direction = "up",
  variant = "fade-up",
  once = true,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }

    const rect = node.getBoundingClientRect();
    if (rect.top < window.innerHeight + 24 && rect.bottom > -24) {
      setVisible(true);
      if (once) return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            if (once) {
              observer.unobserve(entry.target);
            }
          } else if (!once) {
            setVisible(false);
          }
        }
      },
      {
        threshold: 0.01,
        rootMargin: "0px 0px 24px 0px",
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [once]);

  if (variant === "line-x") {
    return (
      <div
        ref={ref}
        style={{ transitionDelay: `${delayMs}ms` }}
        className={`origin-left transition-transform duration-700 ease-out will-change-transform motion-reduce:transition-none motion-reduce:scale-x-100 ${
          visible ? "scale-x-100" : "scale-x-0"
        } ${className}`}
      />
    );
  }

  if (variant === "clip-up") {
    return (
      <div ref={ref} className={`overflow-hidden ${className}`}>
        <div
          style={{ transitionDelay: `${delayMs}ms` }}
          className={`transition-[transform,opacity] duration-700 ease-out will-change-transform motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
            visible
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-[105%]"
          }`}
        >
          {children}
        </div>
      </div>
    );
  }

  if (variant === "shutter") {
    return (
      <div ref={ref} className={className}>
        <div
          style={{ transitionDelay: `${delayMs}ms` }}
          className={visible ? "shutter-clip-visible" : "shutter-clip-hidden"}
        >
          {children}
        </div>
      </div>
    );
  }

  const hiddenTransform = {
    up: "translate-y-5",
    down: "-translate-y-5",
    left: "translate-x-5",
    right: "-translate-x-5",
    none: "",
  }[direction];

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`transition-[transform,opacity] duration-700 ease-out will-change-transform motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-x-0 motion-reduce:translate-y-0 ${
        visible
          ? "opacity-100 translate-x-0 translate-y-0"
          : `opacity-0 ${hiddenTransform}`
      } ${className}`}
    >
      {children}
    </div>
  );
}

interface AnimatedCounterProps {
  target: number;
  durationMs?: number;
  className?: string;
  once?: boolean;
}

export function AnimatedCounter({
  target,
  durationMs = 800,
  className = "",
  once = true,
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [displayValue, setDisplayValue] = useState<number>(0);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplayValue(target);
      return;
    }

    let rafId = 0;

    const runAnimation = () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = durationMs > 0 ? Math.min(1, elapsed / durationMs) : 1;
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplayValue(Math.round(target * eased));
        if (progress < 1) {
          rafId = window.requestAnimationFrame(step);
        } else {
          setDisplayValue(target);
          rafId = 0;
        }
      };

      rafId = window.requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            runAnimation();
            if (once) {
              observer.unobserve(entry.target);
            }
          } else if (!once) {
            if (rafId) {
              window.cancelAnimationFrame(rafId);
              rafId = 0;
            }
            setDisplayValue(0);
          }
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [target, durationMs, once]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {displayValue}
    </span>
  );
}
