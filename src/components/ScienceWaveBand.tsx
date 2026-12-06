"use client";

import React, { useEffect, useRef } from "react";

/**
 * Interactive 3-layer scientific oscilloscope wave band separating Hero and About sections.
 * Pointer movement modulates frequency & local Gaussian resonance; clicks trigger a damped ripple.
 */
export function ScienceWaveBand() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const telemetryRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 0;
    let height = 0;
    let dpr = 1;

    const pointer = {
      active: false,
      x: 0.5, // normalized 0..1
      y: 0.5,
      smoothX: 0.5,
      smoothY: 0.5,
      intensity: 0,
    };

    let clickEnergy = 0;
    let clickOriginX = 0.5;
    let inView = true;
    let rafId = 0;
    let lastTime = 0;
    let phase = 0;
    let lastTelemetryTime = 0;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    const drawFrame = (now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const midY = height / 2;

      // Subtle oscilloscope graticule: center axis + vertical division ticks
      ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(width, midY);
      ctx.stroke();

      const divisions = 16;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
      for (let i = 1; i < divisions; i++) {
        const tx = (width * i) / divisions;
        ctx.beginPath();
        ctx.moveTo(tx, 0);
        ctx.lineTo(tx, height);
        ctx.stroke();
      }

      // Pointer vertical crosshair guide when hovering
      if (pointer.intensity > 0.02) {
        const px = pointer.smoothX * width;
        ctx.strokeStyle = `rgba(255, 230, 0, ${(0.22 * pointer.intensity).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px, 0);
        ctx.lineTo(px, height);
        ctx.stroke();
      }

      const freqFactor = 1 + pointer.intensity * (pointer.smoothX - 0.5) * 0.8;
      const ampBoost =
        1 + pointer.intensity * (1 - pointer.smoothY) * 0.55 + clickEnergy * 0.45;
      const baseAmp = height * 0.23 * ampBoost;

      const step = width > 720 ? 3 : 4;
      const layers: Array<{
        freqMult: number;
        speedMult: number;
        ampMult: number;
        phaseOffset: number;
        stroke: string;
        lineWidth: number;
        isPrimary: boolean;
      }> = [
        {
          freqMult: 2.1,
          speedMult: 0.72,
          ampMult: 0.55,
          phaseOffset: 1.4,
          stroke: "rgba(255, 255, 255, 0.14)",
          lineWidth: 1,
          isPrimary: false,
        },
        {
          freqMult: 1.45,
          speedMult: -1.15,
          ampMult: 0.74,
          phaseOffset: 2.9,
          stroke: "rgba(255, 255, 255, 0.28)",
          lineWidth: 1.25,
          isPrimary: false,
        },
        {
          freqMult: 1.0,
          speedMult: 1.0,
          ampMult: 1.0,
          phaseOffset: 0,
          stroke: "#FFE600",
          lineWidth: 2,
          isPrimary: true,
        },
      ];

      for (const layer of layers) {
        ctx.strokeStyle = layer.stroke;
        ctx.lineWidth = layer.lineWidth;
        ctx.beginPath();

        for (let x = 0; x <= width + step; x += step) {
          const nx = Math.min(1, x / width);
          const edgeEnvelope = Math.sin(nx * Math.PI);
          const carrier =
            Math.sin(
              nx * Math.PI * 4.5 * layer.freqMult * freqFactor +
                phase * layer.speedMult +
                layer.phaseOffset
            ) *
            Math.cos(nx * Math.PI * 1.4 - phase * 0.35);

          let mod = 1;
          if (pointer.intensity > 0.01) {
            const dx = nx - pointer.smoothX;
            const gaussian = Math.exp(-(dx * dx) / 0.014);
            mod += gaussian * pointer.intensity * (layer.isPrimary ? 0.85 : 0.45);
          }

          let ripple = 0;
          if (clickEnergy > 0.01) {
            const dist = Math.abs(nx - clickOriginX);
            ripple =
              Math.sin(dist * 48 - phase * 5) *
              Math.exp(-dist * 7) *
              clickEnergy *
              height *
              0.26;
          }

          const y =
            midY + carrier * baseAmp * layer.ampMult * edgeEnvelope * mod + ripple;

          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }

        ctx.stroke();
      }

      if (
        telemetryRef.current &&
        (now - lastTelemetryTime > 85 || lastTelemetryTime === 0)
      ) {
        lastTelemetryTime = now;
        const hz = (2.4 * freqFactor).toFixed(2);
        const amp = ampBoost.toFixed(2);
        telemetryRef.current.textContent = `FREQ ${hz} Hz · AMP ${amp}`;
      }
    };

    const tick = (now: number) => {
      if (!inView || document.hidden) {
        rafId = 0;
        lastTime = 0;
        return;
      }

      if (lastTime === 0) {
        lastTime = now;
      }
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      phase += dt * 2.4;

      const targetIntensity = pointer.active ? 1 : 0;
      const smooth = 1 - Math.exp(-8 * dt);
      pointer.intensity += (targetIntensity - pointer.intensity) * smooth;
      pointer.smoothX += (pointer.x - pointer.smoothX) * smooth;
      pointer.smoothY += (pointer.y - pointer.smoothY) * smooth;

      clickEnergy *= Math.exp(-3.6 * dt);
      if (clickEnergy < 0.005) clickEnergy = 0;

      drawFrame(now);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (prefersReduced) {
        drawFrame(performance.now());
        return;
      }
      if (!rafId && inView && !document.hidden) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            resize();
            if (prefersReduced) drawFrame(performance.now());
          })
        : null;
    resizeObserver?.observe(container);
    resize();

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          inView = entry.isIntersecting;
          if (entry.isIntersecting) {
            startLoop();
          }
        }
      },
      { rootMargin: "120px" }
    );
    intersectionObserver.observe(container);

    const onVisibilityChange = () => {
      if (!document.hidden) {
        startLoop();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointer.active = true;
      pointer.x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      pointer.y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (prefersReduced) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0) return;
      clickOriginX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      clickEnergy = 1;
    };

    container.addEventListener("pointermove", onPointerMove, { passive: true });
    container.addEventListener("pointerleave", onPointerLeave);
    container.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);

    startLoop();

    return () => {
      intersectionObserver.disconnect();
      resizeObserver?.disconnect();
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
      container.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="relative z-10 w-full h-[88px] sm:h-[104px] bg-[var(--bg-ink)] border-y border-white/15 overflow-hidden select-none cursor-crosshair"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />

      {/* Top-Left Channel Label */}
      <span className="pointer-events-none absolute top-2 left-4 sm:left-8 font-mono text-[10px] tracking-[0.16em] text-slate-400">
        SCI-OSC // PSU 69
      </span>

      {/* Top-Right Live Telemetry Readout */}
      <span
        ref={telemetryRef}
        className="pointer-events-none absolute top-2 right-4 sm:right-8 font-mono text-[10px] tabular-nums text-[#FFE600]/85"
      >
        FREQ 2.40 Hz · AMP 1.00
      </span>

      {/* Bottom-Right Subtle Prompt */}
      <span className="pointer-events-none hidden sm:block absolute bottom-1.5 right-8 font-mono text-[9px] tracking-[0.12em] text-slate-500">
        MOVE / CLICK TO MODULATE
      </span>
    </div>
  );
}
