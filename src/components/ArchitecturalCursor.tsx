"use client";

import React, { useEffect, useRef } from "react";

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], [role="slider"], input, select, textarea';

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export function ArchitecturalCursor() {
  const reticleRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (
      !window.matchMedia("(pointer: fine)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const reticle = reticleRef.current;
    const frame = frameRef.current;
    if (!reticle || !frame) return;

    let visible = false;
    let isInteractive = false;
    let isPressed = false;
    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let rafId = 0;
    let activeMagneticEl: HTMLElement | null = null;

    const applyFrameTransform = () => {
      const scale = isPressed ? 0.82 : isInteractive ? 1 : 0.63;
      frame.style.transform = `translate3d(-50%, -50%, 0) scale(${scale})`;
      frame.dataset.active = isInteractive ? "true" : "false";
    };

    const resetMagnetic = () => {
      if (activeMagneticEl) {
        activeMagneticEl.style.transform = "";
        activeMagneticEl = null;
      }
    };

    const tick = () => {
      const dx = targetX - currentX;
      const dy = targetY - currentY;
      currentX += dx * 0.2;
      currentY += dy * 0.2;

      reticle.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;

      if (Math.abs(dx) > 0.1 || Math.abs(dy) > 0.1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        currentX = targetX;
        currentY = targetY;
        reticle.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;
        rafId = 0;
      }
    };

    const ensureLoop = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;

      if (!visible) {
        visible = true;
        currentX = e.clientX;
        currentY = e.clientY;
        reticle.style.opacity = "1";
      }

      targetX = e.clientX;
      targetY = e.clientY;
      ensureLoop();

      const targetEl = e.target instanceof Element ? e.target : null;
      const nextInteractive = Boolean(targetEl?.closest(INTERACTIVE_SELECTOR));
      if (nextInteractive !== isInteractive) {
        isInteractive = nextInteractive;
        applyFrameTransform();
      }

      const magneticEl = targetEl?.closest<HTMLElement>('[data-magnetic="true"]');
      if (magneticEl) {
        if (activeMagneticEl && activeMagneticEl !== magneticEl) {
          activeMagneticEl.style.transform = "";
        }
        activeMagneticEl = magneticEl;
        const rect = magneticEl.getBoundingClientRect();
        const pullX = clamp(
          (e.clientX - (rect.left + rect.width / 2)) * 0.22,
          -6,
          6
        );
        const pullY = clamp(
          (e.clientY - (rect.top + rect.height / 2)) * 0.22,
          -6,
          6
        );
        magneticEl.style.transform = `translate3d(${pullX.toFixed(2)}px, ${pullY.toFixed(2)}px, 0)`;
      } else if (activeMagneticEl) {
        resetMagnetic();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      isPressed = true;
      applyFrameTransform();

      if (
        (e.pointerType === "mouse" || e.pointerType === "pen") &&
        typeof document !== "undefined"
      ) {
        const ping = document.createElement("span");
        ping.setAttribute("aria-hidden", "true");
        ping.style.cssText =
          "position:fixed;top:0;left:0;width:28px;height:28px;margin:-14px 0 0 -14px;border:1.5px solid #FFE600;box-shadow:0 0 0 1px rgba(8,11,17,0.45);pointer-events:none;z-index:69;will-change:transform,opacity;";
        ping.style.left = `${e.clientX}px`;
        ping.style.top = `${e.clientY}px`;
        document.body.appendChild(ping);

        const anim = ping.animate(
          [
            { transform: "scale(0.45) rotate(0deg)", opacity: 0.9 },
            { transform: "scale(1.65) rotate(45deg)", opacity: 0 },
          ],
          {
            duration: 450,
            easing: "cubic-bezier(0.16, 1, 0.3, 1)",
            fill: "forwards",
          }
        );
        anim.addEventListener("finish", () => ping.remove());
        anim.addEventListener("cancel", () => ping.remove());
      }
    };

    const onPointerUp = () => {
      isPressed = false;
      applyFrameTransform();
    };

    const onDocumentLeave = () => {
      visible = false;
      reticle.style.opacity = "0";
      resetMagnetic();
    };

    applyFrameTransform();
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    document.addEventListener("mouseleave", onDocumentLeave);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resetMagnetic();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("mouseleave", onDocumentLeave);
    };
  }, []);

  return (
    <div
      ref={reticleRef}
      aria-hidden="true"
      style={{ opacity: 0 }}
      className="pointer-events-none fixed top-0 left-0 z-[70] transition-opacity duration-200 will-change-transform"
    >
      <div
        ref={frameRef}
        className="relative h-[38px] w-[38px] border border-[#080B11]/35 bg-[#FFE600]/[0.04] shadow-[0_0_0_1px_rgba(255,255,255,0.35)] transition-[transform,border-color,background-color] duration-150 ease-out data-[active=true]:border-[#FFE600] data-[active=true]:bg-[#FFE600]/10"
      >
        <span className="absolute -top-[1px] -left-[1px] h-2 w-2 border-t-2 border-l-2 border-[#FFE600]" />
        <span className="absolute -top-[1px] -right-[1px] h-2 w-2 border-t-2 border-r-2 border-[#FFE600]" />
        <span className="absolute -bottom-[1px] -left-[1px] h-2 w-2 border-b-2 border-l-2 border-[#FFE600]" />
        <span className="absolute -bottom-[1px] -right-[1px] h-2 w-2 border-b-2 border-r-2 border-[#FFE600]" />
      </div>
    </div>
  );
}
