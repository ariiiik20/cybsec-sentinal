"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

interface Props {
  active?: boolean;
  size?: number;
}

/**
 * 3D-feeling rotating wireframe core built with pure CSS/SVG transforms.
 * Pulses when `active` (scan in progress).
 */
export function SentinelCore({ active = true, size = 360 }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [computedSize, setComputedSize] = useState<number>(size);

  useEffect(() => {
    if (!containerRef.current) return;
    const el = containerRef.current;
    const compute = () => {
      const w = el.clientWidth || Math.min(window.innerWidth, size);
      const s = Math.min(size, Math.max(120, Math.floor(w)));
      setComputedSize(s);
    };
    compute();
    const ro = new ResizeObserver(() => compute());
    ro.observe(el);
    window.addEventListener("resize", compute);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", compute);
    };
  }, [size]);

  const s = computedSize;

  return (
    <div
      ref={containerRef}
      className="relative flex items-center justify-center"
      style={{ width: s, height: s, perspective: 1200 }}
    >
      {/* Outer glow halo */}
      <div
        className={`absolute inset-0 rounded-full blur-3xl ${active ? "animate-pulse-ring" : ""}`}
        style={{
          background:
            "radial-gradient(circle, color-mix(in oklab, var(--neon) 40%, transparent), transparent 65%)",
        }}
      />

      {/* Rotating wireframe rings */}
      <div className="absolute inset-0 animate-spin-slow" style={{ transformStyle: "preserve-3d" }}>
        {[0, 60, 120].map((deg) => (
          <div
            key={deg}
            className="absolute inset-6 rounded-full border-2"
            style={{
              borderColor: "color-mix(in oklab, var(--neon) 70%, transparent)",
              transform: `rotateX(${deg}deg) rotateY(${deg / 2}deg)`,
              boxShadow:
                "0 0 30px color-mix(in oklab, var(--neon) 35%, transparent), inset 0 0 30px color-mix(in oklab, var(--neon) 25%, transparent)",
            }}
          />
        ))}
      </div>

      <div
        className="absolute inset-8 animate-spin-slower"
        style={{ transformStyle: "preserve-3d" }}
      >
        {[30, 90, 150].map((deg) => (
          <div
            key={deg}
            className="absolute inset-0 rounded-full border"
            style={{
              borderColor: "color-mix(in oklab, var(--neon-soft) 60%, transparent)",
              transform: `rotateX(${deg}deg) rotateZ(${deg}deg)`,
            }}
          />
        ))}
      </div>

      {/* Geometric SVG dodecahedron-ish wireframe */}
      <motion.svg
        viewBox="-100 -100 200 200"
        className="absolute inset-0 m-auto"
        width={size * 0.6}
        height={size * 0.6}
        animate={{ rotate: 360 }}
        transition={{ duration: 24, ease: "linear", repeat: Infinity }}
      >
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          const a2 = ((i + 5) / 12) * Math.PI * 2;
          const round = (n: number) => Number(n.toFixed(6));
          const x = round(Math.cos(a) * 70);
          const y = round(Math.sin(a) * 70);
          const x2 = round(Math.cos(a2) * 70);
          const y2 = round(Math.sin(a2) * 70);
          return (
            <line
              key={i}
              x1={x}
              y1={y}
              x2={x2}
              y2={y2}
              stroke="var(--neon)"
              strokeOpacity="0.55"
              strokeWidth="0.6"
            />
          );
        })}
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          const round = (n: number) => Number(n.toFixed(6));
          return (
            <circle
              key={i}
              cx={round(Math.cos(a) * 70)}
              cy={round(Math.sin(a) * 70)}
              r={2}
              fill="var(--neon)"
            />
          );
        })}
      </motion.svg>

      {/* Core nucleus */}
      <motion.div
        className="relative h-20 w-20 rounded-full neon-glow"
        style={{
          background:
            "radial-gradient(circle at 30% 30%, color-mix(in oklab, var(--neon) 80%, white), var(--neon) 60%, color-mix(in oklab, var(--neon) 30%, black))",
        }}
        animate={active ? { scale: [1, 1.08, 1] } : { scale: 1 }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}
