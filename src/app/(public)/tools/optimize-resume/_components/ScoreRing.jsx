"use client";

// =============================================================================
// ScoreRing.jsx — Animated SVG score ring
// Fix: initial={circ} → animate={circ - dash} (was identical on both branches)
// =============================================================================

import { motion as Motion } from "framer-motion";
import { GRADE_CONFIG } from "./constants";

export default function ScoreRing({ score, grade, size = 140 }) {
  const cfg = GRADE_CONFIG[grade] ?? GRADE_CONFIG["C"];
  const r = 52;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox="0 0 120 120" className="-rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" stroke="#f3f4f6" strokeWidth="10" />
        <Motion.circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke={cfg.color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${circ}`}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ - dash }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-black leading-none" style={{ color: cfg.color }}>
          {score}
        </span>
        <span className="text-sm font-black mt-0.5" style={{ color: cfg.color }}>
          {grade}
        </span>
        <span className="text-xs text-gray-400 font-medium">/ 100</span>
      </div>
    </div>
  );
}
