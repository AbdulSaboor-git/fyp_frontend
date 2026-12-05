import { ArrowRight } from "lucide-react";
import { motion as Motion } from "framer-motion";
import { useRouter } from "next/navigation";
import React from "react";
import { STATUS_CONFIG } from "@/lib/toolsRegistry";

// =============================================================================
// ToolCard
// =============================================================================
export default function ToolCard({ tool, index }) {
  const router = useRouter();
  const isAvailable = tool.status === "available" || tool.status === "beta";
  const StatusIcon = STATUS_CONFIG[tool.status]?.icon;
  const statusLabel = STATUS_CONFIG[tool.status]?.label;
  const Icon = tool.icon;

  return (
    <Motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay: index * 0.07,
        ease: [0.22, 1, 0.36, 1],
      }}
      onClick={() => isAvailable && router.push(tool.href)}
      className={`group relative bg-white rounded-2xl border border-gray-200/80 shadow-xs overflow-hidden transition-all duration-200 ${
        isAvailable
          ? "cursor-pointer hover:shadow-md hover:border-gray-300"
          : "opacity-70 cursor-default"
      }`}
    >
      <div className="p-6 flex flex-col justify-between h-full">
        {/* Icon + status */}
        <div className="flex items-start justify-between mb-4">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center border border-gray-100"
            style={{ backgroundColor: tool.accentLight }}
          >
            <Icon className="w-6 h-6" style={{ color: tool.accent }} />
          </div>

          {statusLabel && (
            <span
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full"
              style={{
                backgroundColor: tool.accentLight,
                color: tool.accent,
              }}
            >
              {StatusIcon && <StatusIcon className="w-3 h-3" />}
              {statusLabel}
            </span>
          )}
        </div>

        {/* Text */}
        <h3 className="font-bold text-gray-900 text-lg leading-tight mb-1">
          {tool.name}
        </h3>
        <p className="text-xs font-medium text-gray-500 mb-3">
          {tool.tagline}
        </p>
        <p className="text-sm text-gray-500 leading-relaxed">
          {tool.description}
        </p>

        {/* CTA */}
        <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
          {isAvailable ? (
            <span
              className="inline-flex items-center gap-1.5 text-sm font-semibold transition-all duration-200 group-hover:gap-2.5"
              style={{ color: tool.accent }}
            >
              Open tool
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </span>
          ) : (
            <span className="text-sm font-medium text-gray-400">
              Not available yet
            </span>
          )}

          <span className="text-xs text-gray-400 capitalize">
            {tool.category}
          </span>
        </div>
      </div>
    </Motion.div>
  );
}
