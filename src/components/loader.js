import { motion as Motion } from "framer-motion";
import React from "react";

// Size configurations for all loader types
const SIZE_CONFIG = {
  xs: {
    dots: { size: "size-1.5", gap: "gap-1", container: "h-6" },
    spinner: { size: "size-4", border: "border-2", container: "h-6" },
    bars: {
      width: "w-1",
      heights: ["8px", "16px", "8px"],
      gap: "gap-1",
      container: "h-6",
    },
    pulse: { size: "size-4", container: "h-6" },
  },
  sm: {
    dots: { size: "size-2", gap: "gap-1.5", container: "h-8" },
    spinner: { size: "size-5", border: "border-2", container: "h-8" },
    bars: {
      width: "w-1",
      heights: ["10px", "20px", "10px"],
      gap: "gap-1",
      container: "h-8",
    },
    pulse: { size: "size-5", container: "h-8" },
  },
  md: {
    dots: { size: "size-2.5", gap: "gap-2", container: "h-10" },
    spinner: { size: "size-8", border: "border-[3px]", container: "h-10" },
    bars: {
      width: "w-1.5",
      heights: ["16px", "32px", "16px"],
      gap: "gap-1.5",
      container: "h-10",
    },
    pulse: { size: "size-8", container: "h-10" },
  },
  lg: {
    dots: { size: "size-3", gap: "gap-2.5", container: "h-12" },
    spinner: { size: "size-10", border: "border-4", container: "h-12" },
    bars: {
      width: "w-2",
      heights: ["20px", "40px", "20px"],
      gap: "gap-2",
      container: "h-12",
    },
    pulse: { size: "size-10", container: "h-12" },
  },
  xl: {
    dots: { size: "size-4", gap: "gap-3", container: "h-16" },
    spinner: { size: "size-12", border: "border-4", container: "h-16" },
    bars: {
      width: "w-2.5",
      heights: ["24px", "48px", "24px"],
      gap: "gap-2",
      container: "h-16",
    },
    pulse: { size: "size-12", container: "h-16" },
  },
  "2xl": {
    dots: { size: "size-5", gap: "gap-4", container: "h-20" },
    spinner: { size: "size-16", border: "border-[5px]", container: "h-20" },
    bars: {
      width: "w-3",
      heights: ["32px", "64px", "32px"],
      gap: "gap-2.5",
      container: "h-20",
    },
    pulse: { size: "size-16", container: "h-20" },
  },
  "3xl": {
    dots: { size: "size-6", gap: "gap-5", container: "h-24" },
    spinner: { size: "size-20", border: "border-[6px]", container: "h-24" },
    bars: {
      width: "w-4",
      heights: ["40px", "80px", "40px"],
      gap: "gap-3",
      container: "h-24",
    },
    pulse: { size: "size-20", container: "h-24" },
  },
};

export default function Loader({
  color = "purple-600",
  size = "md",
  type = "dots",
}) {
  const config = SIZE_CONFIG[size] || SIZE_CONFIG.md;

  if (type === "pulse") {
    color = "bg-" + color;
    return (
      <div
        className={`flex items-center justify-center ${config.pulse.container}`}
      >
        <Motion.div
          className={`${config.pulse.size} rounded-full ${color}`}
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 1.5,
            ease: "easeInOut",
            repeat: Infinity,
          }}
        />
      </div>
    );
  }

  if (type === "spinner") {
    // Extract color value for border
    const borderColor = "border-t-" + color;

    return (
      <div
        className={`flex items-center justify-center ${config.spinner.container}`}
      >
        <Motion.div
          className={`${config.spinner.size} ${config.spinner.border} border-gray-200 rounded-full`}
          style={{
            borderTopColor: `var(--tw-${borderColor})` || "#9333ea",
          }}
          animate={{ rotate: 360 }}
          transition={{
            duration: 1,
            ease: "linear",
            repeat: Infinity,
          }}
        />
      </div>
    );
  }

  if (type === "bars") {
    color = "bg-" + color;
    return (
      <div
        className={`flex items-center ${config.bars.gap} ${config.bars.container}`}
      >
        {[0, 1, 2, 3].map((i) => (
          <Motion.div
            key={i}
            className={`${config.bars.width} rounded-full ${color}`}
            animate={{
              height: config.bars.heights,
            }}
            transition={{
              duration: 0.8,
              ease: "easeInOut",
              repeat: Infinity,
              delay: i * 0.15,
            }}
          />
        ))}
      </div>
    );
  }
  color = "bg-" + color;
  // Default: dots
  return (
    <div
      className={`flex items-center ${config.dots.gap} ${config.dots.container}`}
    >
      {[0, 1, 2].map((i) => (
        <Motion.span
          key={i}
          className={`${config.dots.size} aspect-square rounded-full ${color}`}
          animate={{
            y: [0, -8, 0],
            opacity: [0.4, 1, 0.4],
          }}
          transition={{
            duration: 0.6,
            ease: "easeInOut",
            repeat: Infinity,
            delay: i * 0.15,
          }}
        />
      ))}
    </div>
  );
}

// Alternative exports for specific use cases
export function DotsLoader({ color, size }) {
  return <Loader color={color} size={size} type="dots" />;
}

export function SpinnerLoader({ color, size }) {
  return <Loader color={color} size={size} type="spinner" />;
}

export function BarsLoader({ color, size }) {
  return <Loader color={color} size={size} type="bars" />;
}

export function PulseLoader({ color, size }) {
  return <Loader color={color} size={size} type="pulse" />;
}
