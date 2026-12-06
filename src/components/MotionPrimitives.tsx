"use client";

import React, { useEffect, useRef, useState } from "react";

interface KineticHeadingProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "h4";
  className?: string;
  delayMs?: number;
  once?: boolean;
}

/**
 * Splits a heading by spaces and reveals each token vertically from a masked baseline
 * on scroll intersection.
 */
export function KineticHeading({
  text,
  as: Tag = "h2",
  className = "",
  delayMs = 0,
  once = true,
}: KineticHeadingProps) {
  const ref = useRef<HTMLHeadingElement | null>(null);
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
      { threshold: 0.05, rootMargin: "0px 0px 24px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [once]);

  const tokens = text.split(" ");

  return (
    <Tag ref={ref} className={className}>
      {tokens.map((word, idx) => (
        <React.Fragment key={`${word}-${idx}`}>
          <span className="inline-block overflow-hidden align-bottom py-[0.06em] -my-[0.06em]">
            <span
              style={{ transitionDelay: `${delayMs + idx * 55}ms` }}
              className={`inline-block transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform motion-reduce:transition-none motion-reduce:transform-none ${
                visible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-[115%]"
              }`}
            >
              {word}
            </span>
          </span>
          {idx < tokens.length - 1 ? " " : null}
        </React.Fragment>
      ))}
    </Tag>
  );
}

interface RollUpTextProps {
  text: string;
  className?: string;
}

/**
 * Two-layer kinetic text roll-up activated on parent `.group:hover`.
 */
export function RollUpText({ text, className = "" }: RollUpTextProps) {
  return (
    <span
      className={`relative inline-flex overflow-hidden leading-[1.2] align-middle ${className}`}
    >
      <span className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-[115%] motion-reduce:transition-none motion-reduce:transform-none">
        {text}
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 inline-block translate-y-[115%] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0 motion-reduce:hidden"
      >
        {text}
      </span>
    </span>
  );
}
