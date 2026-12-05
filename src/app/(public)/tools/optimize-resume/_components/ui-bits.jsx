"use client";

// =============================================================================
// ui-bits.jsx — Small reusable sub-components used only within optimize-resume
//   - KeywordBadges
//   - ModeSelector
//   - JobDescriptionInput
// =============================================================================

import { Tag, Briefcase, SlidersHorizontal, CheckCircle2 } from "lucide-react";
import { MODE } from "./constants";

// ---------------------------------------------------------------------------
// KeywordBadges
// ---------------------------------------------------------------------------
export function KeywordBadges({ keywords }) {
  if (!keywords?.length) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {keywords.slice(0, 20).map((kw) => (
        <span
          key={kw}
          className="px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200"
        >
          {kw}
        </span>
      ))}
      {keywords.length > 20 && (
        <span className="text-xs text-gray-400 self-center">+{keywords.length - 20} more</span>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// ModeSelector
// ---------------------------------------------------------------------------
const MODES = [
  {
    id: MODE.JOB_SPECIFIC,
    label: "Job-Specific Optimisation",
    desc: "Tailored to a job description — keyword matching, targeted rewrites, ATS score vs JD",
    icon: Briefcase,
    color: "#6366f1",
    bg: "#eef2ff",
  },
  {
    id: MODE.GENERAL,
    label: "General Optimisation",
    desc: "Best-practice rewrites — action verbs, quantification, stronger bullets — no JD needed",
    icon: SlidersHorizontal,
    color: "#6d28d9",
    bg: "#f5f3ff",
  },
];

export function ModeSelector({ mode, onChange }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {MODES.map((m) => {
        const active = mode === m.id;
        return (
          <button
            key={m.id}
            onClick={() => onChange(m.id)}
            className={`relative p-5 rounded-2xl border-2 text-left transition-all duration-200 hover:shadow-md ${
              active ? "shadow-md" : "border-gray-200 hover:border-gray-300 bg-white"
            }`}
            style={active ? { borderColor: m.color, backgroundColor: m.bg } : {}}
          >
            {active && (
              <div
                className="absolute top-3 right-3 w-5 h-5 rounded-full flex items-center justify-center"
                style={{ backgroundColor: m.color }}
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-white" />
              </div>
            )}
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
              style={{ backgroundColor: active ? m.color + "20" : "#f3f4f6" }}
            >
              <m.icon className="w-5 h-5" style={{ color: active ? m.color : "#6b7280" }} />
            </div>
            <p className="font-black text-gray-900 text-sm mb-1">{m.label}</p>
            <p className="text-xs text-gray-500 leading-relaxed">{m.desc}</p>
          </button>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// JobDescriptionInput
// ---------------------------------------------------------------------------
export function JobDescriptionInput({ value, onChange }) {
  const len = value.trim().length;
  const enough = len >= 50;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={
          "Paste the full job posting here…\n\nThe optimizer will extract keywords, rewrite your bullets with targeted action verbs and metrics, and tailor your summary to this specific role."
        }
        rows={10}
        className="w-full text-sm text-gray-700 bg-transparent outline-none resize-none placeholder:text-gray-400 leading-relaxed"
      />
      <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
        <span className={`text-xs font-medium ${enough ? "text-green-600" : "text-gray-400"}`}>
          {enough ? `✓ ${len} characters` : `${50 - len} more chars needed`}
        </span>
        {value && (
          <button
            onClick={() => onChange("")}
            className="text-xs text-gray-400 hover:text-gray-600 font-semibold"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
