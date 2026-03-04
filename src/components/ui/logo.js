// ==========================================
// BRAND LOGO (for consistency across auth pages)
// ==========================================

import { FileText } from "lucide-react";

export function BrandLogoOnly({ className }) {
  return (
    <div
      className={`h-12 aspect-square rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center ${className}`}
    >
      <FileText className="text-white w-2/3 h-2/3" />
    </div>
  );
}

export default function BrandLogo({
  size = "md",
  className = "",
  titleOnly = false,
  showSubtitle = true,
  theme = "light",
}) {
  const sizes = {
    xs: "w-7 h-7",
    sm: "w-8 h-8",
    md: "w-10 h-10",
    lg: "w-12 h-12",
    xl: "w-14 h-14",
  };
  var titleSize = "text-xl";
  var subtitleSize = "text-xs";

  if (size === "xs") {
    titleSize = "text-base";
    subtitleSize = "text-[8px]";
  } else if (size === "sm") {
    titleSize = "text-lg";
    subtitleSize = "text-[10px]";
  } else if (size === "md") {
    titleSize = "text-xl";
    subtitleSize = "text-xs";
  } else if (size === "lg") {
    titleSize = "text-2xl";
    subtitleSize = "text-[13px]";
  } else if (size === "xl") {
    titleSize = "text-3xl";
    subtitleSize = "text-sm";
  }

  if (theme === "dark") {
    subtitleSize = subtitleSize + " text-gray-300";
    titleSize = titleSize + " from-purple-300 to-pink-400";
  } else {
    subtitleSize = subtitleSize + " text-gray-500";
    titleSize = titleSize + " from-purple-600 to-pink-600";
  }

  return (
    <div className={`flex items-center gap-3 justify-center ${className}`}>
      {!titleOnly && (
        <div
          className={`${sizes[size]} rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center drop-shadow-xs drop-shadow-white/30 `}
        >
          <FileText className="text-white w-2/3 h-2/3 " />
        </div>
      )}
      <div>
        <h1
          className={`${titleSize} font-bold bg-gradient-to-r bg-clip-text text-transparent drop-shadow-xs drop-shadow-white/30`}
        >
          Resume AI
        </h1>
        {showSubtitle && (
          <p
            className={`${subtitleSize} -mt-0.5 drop-shadow-xs drop-shadow-white/30`}
          >
            AI Resume Optimizer
          </p>
        )}
      </div>
    </div>
  );
}
