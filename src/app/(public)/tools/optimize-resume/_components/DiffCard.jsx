"use client";

// =============================================================================
// DiffCard.jsx — Single before/after diff section card
// =============================================================================

import { useState } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { GitCompareArrows, RotateCcw, ChevronDown, ChevronUp, ArrowRight } from "lucide-react";

function Side({ items, side }) {
  const isAfter = side === "after";
  const colorCls = isAfter
    ? "bg-green-50 border-green-100 text-green-800"
    : "bg-red-50 border-red-100 text-red-800";
  const labelCls = isAfter ? "text-green-600" : "text-red-500";
  const arr = Array.isArray(items) ? items : [items];

  return (
    <div className={`flex-1 rounded-xl border p-3.5 ${colorCls}`}>
      <p className={`text-xs font-bold mb-2 ${labelCls}`}>
        {isAfter ? "✨ After" : "📄 Before"}
      </p>
      <ul className="space-y-1.5">
        {arr.map((item, j) => (
          <li key={j} className="text-xs leading-relaxed flex gap-2">
            <span className="mt-1.5 w-1 h-1 rounded-full bg-current shrink-0" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function DiffCard({ section, index, onRevert }) {
  const [expanded, setExpanded] = useState(true);

  return (
    <Motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
    >
      {/* Header */}
      <button
        onClick={() => setExpanded((e) => !e)}
        className="w-full px-5 py-3.5 flex items-center justify-between hover:bg-gray-50/60 transition-colors text-left"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-violet-50 flex items-center justify-center shrink-0">
            <GitCompareArrows className="w-3.5 h-3.5 text-violet-600" />
          </div>
          <span className="font-semibold text-gray-900 text-sm truncate">{section.label}</span>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 shrink-0">
            Changed
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0 ml-2">
          {onRevert && (
            <span
              role="button"
              onClick={(e) => { e.stopPropagation(); onRevert(section); }}
              className="flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-violet-600 px-2 py-1 rounded-lg hover:bg-violet-50 transition-all"
            >
              <RotateCcw className="w-3 h-3" /> Revert
            </span>
          )}
          {expanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </div>
      </button>

      {/* Body */}
      <AnimatePresence>
        {expanded && (
          <Motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 pt-3 flex flex-col sm:flex-row gap-3 border-t border-gray-100">
              <Side items={section.before} side="before" />
              <div className="hidden sm:flex items-center justify-center shrink-0">
                <ArrowRight className="w-4 h-4 text-violet-400" />
              </div>
              <Side items={section.after} side="after" />
            </div>
          </Motion.div>
        )}
      </AnimatePresence>
    </Motion.div>
  );
}
