export interface SparkBurstEvent {
  currentTarget?: EventTarget | null;
  clientX?: number;
  clientY?: number;
}

export function triggerSparkBurst(e?: SparkBurstEvent): void {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let originX = window.innerWidth / 2;
  let originY = window.innerHeight / 2;

  if (
    typeof e?.clientX === "number" &&
    typeof e?.clientY === "number" &&
    (e.clientX !== 0 || e.clientY !== 0)
  ) {
    originX = e.clientX;
    originY = e.clientY;
  } else if (e?.currentTarget instanceof Element) {
    const rect = e.currentTarget.getBoundingClientRect();
    originX = rect.left + rect.width / 2;
    originY = rect.top + rect.height / 2;
  }

  const container = document.createElement("div");
  container.setAttribute("aria-hidden", "true");
  container.className = "pointer-events-none fixed inset-0 z-[80] overflow-hidden";
  document.body.appendChild(container);

  const count = 10;
  for (let i = 0; i < count; i++) {
    const spark = document.createElement("span");
    const isAccent = i % 3 !== 2;
    spark.style.position = "fixed";
    spark.style.left = `${originX}px`;
    spark.style.top = `${originY}px`;
    spark.style.width = "4px";
    spark.style.height = "4px";
    spark.style.backgroundColor = isAccent ? "#FFE600" : "#080B11";
    spark.style.border = isAccent
      ? "1px solid rgba(8, 11, 17, 0.45)"
      : "1px solid rgba(255, 230, 0, 0.8)";
    spark.style.marginLeft = "-2px";
    spark.style.marginTop = "-2px";
    container.appendChild(spark);

    const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
    const distance = 22 + Math.random() * 26;
    const tx = Math.cos(angle) * distance;
    const ty = Math.sin(angle) * distance;
    const rot = (Math.random() - 0.5) * 180;

    spark.animate(
      [
        {
          transform: "translate3d(0, 0, 0) rotate(0deg) scale(1.15)",
          opacity: 1,
        },
        {
          transform: `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${rot.toFixed(0)}deg) scale(0.35)`,
          opacity: 0,
        },
      ],
      {
        duration: 460,
        easing: "cubic-bezier(0.16, 1, 0.3, 1)",
        fill: "forwards",
      }
    );
  }

  window.setTimeout(() => {
    container.remove();
  }, 520);
}
