"use client";

import { useEffect } from "react";

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export function ArchitecturalCursor() {
  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!finePointer.matches || reducedMotion.matches) {
      return;
    }

    let activeMagneticEl: HTMLElement | null = null;

    const resetMagnetic = () => {
      if (activeMagneticEl) {
        activeMagneticEl.style.transform = "";
        activeMagneticEl = null;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;

      const targetEl = e.target instanceof Element ? e.target : null;
      const magneticEl = targetEl?.closest<HTMLElement>('[data-magnetic="true"]');
      if (magneticEl) {
        if (activeMagneticEl && activeMagneticEl !== magneticEl) {
          activeMagneticEl.style.transform = "";
        }
        activeMagneticEl = magneticEl;
        const rect = magneticEl.getBoundingClientRect();
        const pullX = clamp(
          (e.clientX - (rect.left + rect.width / 2)) * 0.2,
          -5,
          5
        );
        const pullY = clamp(
          (e.clientY - (rect.top + rect.height / 2)) * 0.2,
          -5,
          5
        );
        magneticEl.style.transform = `translate3d(${pullX.toFixed(2)}px, ${pullY.toFixed(2)}px, 0)`;
      } else if (activeMagneticEl) {
        resetMagnetic();
      }
    };

    const onDocumentLeave = () => {
      resetMagnetic();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onDocumentLeave);

    return () => {
      resetMagnetic();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onDocumentLeave);
    };
  }, []);

  return null;
}
