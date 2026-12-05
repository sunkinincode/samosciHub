"use client";

import React, { useEffect, useRef, useState } from "react";

interface ScrollRevealProps {
  children?: React.ReactNode;
  className?: string;
  delayMs?: number;
  direction?: "up" | "down" | "left" | "right" | "none";
  variant?: "fade-up" | "clip-up" | "line-x";
}

export function ScrollReveal({
  children,
  className = "",
  delayMs = 0,
  direction = "up",
  variant = "fade-up",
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

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -24px 0px",
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  if (variant === "line-x") {
    return (
      <div
        ref={ref}
        style={{ transitionDelay: `${delayMs}ms` }}
        className={`origin-left transition-transform duration-700 ease-out will-change-transform ${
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
          className={`transition-[transform,opacity] duration-700 ease-out will-change-transform ${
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
      className={`transition-[transform,opacity] duration-700 ease-out will-change-transform ${
        visible
          ? "opacity-100 translate-x-0 translate-y-0"
          : `opacity-0 ${hiddenTransform}`
      } ${className}`}
    >
      {children}
    </div>
  );
}
