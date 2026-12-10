"use client";

import React, { useEffect, useRef } from "react";

interface ScienceConstellationProps {
  className?: string;
}

interface NodeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  accent: boolean;
}

export function ScienceConstellation({
  className = "",
}: ScienceConstellationProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let isInView = false;
    let isTabVisible = !document.hidden;
    let rafId = 0;
    let pointerX = -9999;
    let pointerY = -9999;

    const isMobile = window.innerWidth < 768;
    const nodeCount = isMobile ? 18 : 36;
    const maxDist = 135;

    const particles: NodeParticle[] = Array.from(
      { length: nodeCount },
      (_, idx) => ({
        x: Math.random() * 1200,
        y: Math.random() * 800,
        vx: (Math.random() - 0.5) * 0.38,
        vy: (Math.random() - 0.5) * 0.38,
        size: idx % 4 === 0 ? 3 : 2,
        accent: idx % 3 === 0,
      })
    );

    const updateSize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const nextW = Math.max(1, parent.clientWidth);
      const nextH = Math.max(1, parent.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (width === 0 || height === 0) {
        particles.forEach((p) => {
          p.x = Math.random() * nextW;
          p.y = Math.random() * nextH;
        });
      } else {
        const scaleX = nextW / width;
        const scaleY = nextH / height;
        particles.forEach((p) => {
          p.x *= scaleX;
          p.y *= scaleY;
        });
      }

      width = nextW;
      height = nextH;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = () => {
      if (!isInView || !isTabVisible) {
        rafId = 0;
        return;
      }

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x <= 0 || p.x >= width) {
          p.vx *= -1;
          p.x = Math.max(0, Math.min(width, p.x));
        }
        if (p.y <= 0 || p.y >= height) {
          p.vy *= -1;
          p.y = Math.max(0, Math.min(height, p.y));
        }

        // Gentle pointer attraction
        if (pointerX >= 0 && pointerY >= 0) {
          const pdx = pointerX - p.x;
          const pdy = pointerY - p.y;
          const pDist = Math.hypot(pdx, pdy);
          if (pDist > 1 && pDist < 170) {
            p.x += (pdx / pDist) * 0.25;
            p.y += (pdy / pDist) * 0.25;
          }
        }
      }

      // Draw connecting lines
      ctx.lineWidth = 1;
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        const aNearPointer =
          pointerX >= 0 && Math.hypot(pointerX - a.x, pointerY - a.y) < 160;

        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * (aNearPointer ? 0.26 : 0.1);
            ctx.strokeStyle = aNearPointer
              ? `rgba(255, 230, 0, ${alpha.toFixed(3)})`
              : `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        if (aNearPointer) {
          const pDist = Math.hypot(pointerX - a.x, pointerY - a.y);
          const alpha = (1 - pDist / 160) * 0.35;
          ctx.strokeStyle = `rgba(255, 230, 0, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(pointerX, pointerY);
          ctx.stroke();
        }
      }

      // Draw crisp square nodes
      for (const p of particles) {
        ctx.fillStyle = p.accent
          ? "rgba(255, 230, 0, 0.72)"
          : "rgba(255, 255, 255, 0.48)";
        ctx.fillRect(
          Math.round(p.x - p.size / 2),
          Math.round(p.y - p.size / 2),
          p.size,
          p.size
        );
      }

      rafId = window.requestAnimationFrame(drawFrame);
    };

    const startLoop = () => {
      if (!rafId && isInView && isTabVisible) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    updateSize();

    const resizeObserver = new ResizeObserver(updateSize);
    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        isInView = Boolean(entry?.isIntersecting);
        if (isInView) {
          startLoop();
        }
      },
      { threshold: 0.01 }
    );
    io.observe(canvas);

    const onVisibility = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) {
        startLoop();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      const rect = canvas.getBoundingClientRect();
      if (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        pointerX = e.clientX - rect.left;
        pointerY = e.clientY - rect.top;
      } else {
        pointerX = -9999;
        pointerY = -9999;
      }
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-0 ${className}`}
    />
  );
}
