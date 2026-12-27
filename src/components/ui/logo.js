"use client";

import { useId } from "react";

// ==========================================
// BRAND LOGO — Vector SVG mark + wordmark
// ==========================================

export function BrandLogoMark({ className = "w-10 h-10" }) {
  const gradId = useId();

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <linearGradient
          id={gradId}
          x1="0"
          y1="0"
          x2="512"
          y2="512"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#9333EA" />
          <stop offset="100%" stopColor="#DB2777" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="112" fill={`url(#${gradId})`} />
      <g
        stroke="#FFFFFF"
        strokeWidth="28"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M196 116H284L356 188V364C356 381.673 341.673 396 324 396H196C178.327 396 164 381.673 164 364V148C164 130.327 178.327 116 196 116Z" />
        <path d="M284 116V188H356" />
        <line x1="212" y1="256" x2="308" y2="256" />
        <line x1="212" y1="312" x2="308" y2="312" />
        <line x1="212" y1="200" x2="244" y2="200" />
      </g>
    </svg>
  );
}

export function BrandLogoOnly({ className = "w-12 h-12" }) {
  return <BrandLogoMark className={className} />;
}

export default function BrandLogo({
  size = "md",
  className = "",
  titleOnly = false,
  showSubtitle = true,
  theme = "light",
}) {
  const sizes = {
    xs: { icon: "w-6 h-6", title: "text-base", sub: "text-[9px]" },
    sm: { icon: "w-8 h-8", title: "text-lg", sub: "text-[10px]" },
    md: { icon: "w-10 h-10", title: "text-xl", sub: "text-xs" },
    lg: { icon: "w-12 h-12", title: "text-2xl", sub: "text-[13px]" },
    xl: { icon: "w-14 h-14", title: "text-3xl", sub: "text-sm" },
  };

  const s = sizes[size] || sizes.md;
  const titleGradient =
    theme === "dark"
      ? "from-purple-300 to-pink-400"
      : "from-purple-600 to-pink-600";
  const subColor = theme === "dark" ? "text-gray-300" : "text-gray-500";

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {!titleOnly && <BrandLogoMark className={s.icon} />}
      <span className="flex flex-col text-left leading-tight">
        <span
          className={`${s.title} font-bold bg-gradient-to-r ${titleGradient} bg-clip-text text-transparent`}
        >
          Resume AI
        </span>
        {showSubtitle && (
          <span className={`${s.sub} ${subColor} -mt-0.5`}>
            AI Resume Optimizer
          </span>
        )}
      </span>
    </span>
  );
}