"use client";

// =============================================================================
// ScoreComparison.jsx — Before / After ATS score panel
// =============================================================================

import { motion as Motion } from "framer-motion";
import {
  ArrowRight, BarChart3, TrendingUp, Info, XCircle,
  AlertTriangle, Info as InfoIcon,
} from "lucide-react";
import ScoreRing from "./ScoreRing";
import { GRADE_CONFIG, SEVERITY_CONFIG, DIM_ICONS } from "./constants";

export default function ScoreComparison({ beforeScore, afterScore }) {
  if (!beforeScore || !afterScore) return null;

  const beforeCfg = GRADE_CONFIG[beforeScore.grade] ?? GRADE_CONFIG["C"];
  const afterCfg = GRADE_CONFIG[afterScore.grade] ?? GRADE_CONFIG["C"];
  const delta = afterScore.overall_score - beforeScore.overall_score;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-violet-50 flex items-center justify-center">
          <BarChart3 className="w-4 h-4 text-violet-600" />
        </div>
        <div>
          <h3 className="font-black text-gray-900">ATS Score — Before &amp; After</h3>
          <p className="text-xs text-gray-400">7-dimension rule-based analysis, no black box</p>
        </div>
        {delta > 0 && (
          <span className="ml-auto inline-flex items-center gap-1 px-3 py-1 bg-green-50 text-green-700 border border-green-200 rounded-full text-sm font-black">
            <TrendingUp className="w-3.5 h-3.5" /> +{delta} pts
          </span>
        )}
      </div>

      <div className="p-6">
        {/* Rings */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-12 mb-6">
          <div className="flex flex-col items-center gap-2">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Before</span>
            <ScoreRing score={beforeScore.overall_score} grade={beforeScore.grade} size={130} />
            <span className="text-sm font-bold" style={{ color: beforeCfg.color }}>
              {beforeScore.label}
            </span>
          </div>
          <div className="hidden sm:flex flex-col items-center">
            <ArrowRight className="w-8 h-8 text-gray-300" />
            <span className={`text-lg font-black mt-1 ${delta >= 0 ? "text-green-600" : "text-red-500"}`}>
              {delta >= 0 ? "+" : ""}{delta}
            </span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <span className="text-xs font-bold text-violet-600 uppercase tracking-wider">After ✨</span>
            <ScoreRing score={afterScore.overall_score} grade={afterScore.grade} size={130} />
            <span className="text-sm font-bold" style={{ color: afterCfg.color }}>
              {afterScore.label}
            </span>
          </div>
        </div>

        {/* Dimension bars */}
        <div className="space-y-2.5">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Dimension Breakdown</p>
          {afterScore.dimensions?.map((dim, i) => {
            const beforeDim = beforeScore.dimensions?.find((d) => d.key === dim.key);
            const bScore = beforeDim?.score ?? 0;
            const aScore = dim.score;
            const dimDelta = aScore - bScore;
            const Icon = DIM_ICONS[dim.key] ?? BarChart3;
            const scoreColor =
              aScore >= 80 ? "#10b981" : aScore >= 60 ? "#7c3aed" : aScore >= 40 ? "#f59e0b" : "#ef4444";

            return (
              <Motion.div
                key={dim.key}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-gray-50 rounded-xl p-3"
              >
                <div className="flex items-center gap-2 mb-2">
                  <Icon className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                  <span className="text-xs font-semibold text-gray-700 flex-1 min-w-0 truncate">{dim.name}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-gray-400 line-through">{bScore}</span>
                    <span className="text-xs font-black" style={{ color: scoreColor }}>{aScore}</span>
                    {dimDelta !== 0 && (
                      <span className={`text-xs font-bold ${dimDelta > 0 ? "text-green-600" : "text-red-500"}`}>
                        {dimDelta > 0 ? "+" : ""}{dimDelta}
                      </span>
                    )}
                  </div>
                </div>
                <div className="relative h-1.5 bg-gray-200 rounded-full overflow-hidden">
                  <div className="absolute inset-y-0 left-0 bg-gray-300 rounded-full" style={{ width: `${bScore}%` }} />
                  <Motion.div
                    className="absolute inset-y-0 left-0 rounded-full"
                    style={{ backgroundColor: scoreColor }}
                    initial={{ width: `${bScore}%` }}
                    animate={{ width: `${aScore}%` }}
                    transition={{ duration: 0.9, ease: "easeOut", delay: i * 0.05 + 0.3 }}
                  />
                </div>
                {dim.summary && <p className="text-xs text-gray-400 mt-1">{dim.summary}</p>}
              </Motion.div>
            );
          })}
        </div>

        {/* Remaining critical issues */}
        {afterScore.critical_issues?.length > 0 && (
          <div className="mt-4 bg-red-50 border border-red-100 rounded-xl p-4">
            <p className="text-xs font-bold text-red-700 mb-2 flex items-center gap-1.5">
              <XCircle className="w-3.5 h-3.5" />
              {afterScore.critical_issues.length} remaining issue{afterScore.critical_issues.length !== 1 ? "s" : ""}
            </p>
            {afterScore.critical_issues.map((issue, i) => (
              <p key={i} className="text-xs text-red-600 flex gap-2">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
                {issue}
              </p>
            ))}
          </div>
        )}

        {/* Top suggestions */}
        {afterScore.top_suggestions?.length > 0 && (
          <div className="mt-4 space-y-2">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Top Remaining Actions</p>
            {afterScore.top_suggestions.slice(0, 4).map((s, i) => {
              const sevKey = i < 2 ? "critical" : i < 3 ? "warning" : "info";
              const sev = SEVERITY_CONFIG[sevKey];
              const Icon = i < 2 ? XCircle : i < 3 ? AlertTriangle : InfoIcon;
              return (
                <div key={i} className={`flex items-start gap-2.5 p-3 rounded-xl ${sev.bg} border ${sev.border}`}>
                  <Icon className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${sev.color}`} />
                  <p className="text-xs text-gray-700">{s}</p>
                </div>
              );
            })}
          </div>
        )}

        {/* Explainability note */}
        <div className="mt-5 flex items-start gap-3 p-4 bg-blue-50 border border-blue-100 rounded-xl">
          <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
          <p className="text-xs text-blue-800 leading-relaxed">
            <span className="font-bold">How scores are calculated: </span>
            Each dimension uses deterministic rule-based checks — no black box. Contact (10%), Sections (15%),
            Format (15%), Content Quality (20%), ATS Parse Rate (15%), Experience Depth (10%), Keyword Match
            (15% — only with JD, otherwise redistributed). Score is a weighted average across all passing checks.
          </p>
        </div>
      </div>
    </div>
  );
}
