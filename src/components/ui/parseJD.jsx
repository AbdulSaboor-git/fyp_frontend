import { motion as Motion } from "framer-motion";
import React from "react";
import {
  Briefcase,
  CheckCircle2,
  Loader2,
  RefreshCw,
  FileSearch,
} from "lucide-react";

export default function JDInputPanel({
  jdText,
  setJdText,
  parsedJD,
  onParse,
  parsing,
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-sky-50 flex items-center justify-center">
            <Briefcase className="w-4 h-4 text-sky-600" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 text-sm">Job Description</h3>
            <p className="text-xs text-gray-400">Paste the full JD text</p>
          </div>
        </div>
        {parsedJD && (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
            <CheckCircle2 className="w-3 h-3" /> Parsed
          </span>
        )}
      </div>

      <div className="p-6 space-y-4">
        <textarea
          value={jdText}
          onChange={(e) => setJdText(e.target.value)}
          placeholder="Paste the full job description here — include responsibilities, requirements, and preferred skills for best results..."
          rows={8}
          className="w-full px-4 py-3 text-sm text-gray-700 bg-gray-50 rounded-xl border-2 border-gray-200 focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-100 outline-none resize-none transition-all placeholder:text-gray-400"
        />

        {parsedJD && (
          <Motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-3"
          >
            {[
              { label: "Role", value: parsedJD.title?.slice(0, 24) || "—" },
              {
                label: "Required Skills",
                value: parsedJD.required_skills?.length || 0,
              },
              {
                label: "Preferred Skills",
                value: parsedJD.preferred_skills?.length || 0,
              },
              {
                label: "Experience",
                value: parsedJD.experience_years
                  ? `${parsedJD.experience_years}+ yrs`
                  : "—",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="bg-gray-50 rounded-xl px-3 py-2.5 border border-gray-100"
              >
                <div className="text-xs text-gray-400 mb-0.5">{item.label}</div>
                <div className="text-sm font-bold text-gray-800 truncate">
                  {item.value}
                </div>
              </div>
            ))}
          </Motion.div>
        )}

        <button
          onClick={onParse}
          disabled={parsing || jdText.trim().length < 50}
          className="w-full py-2.5 rounded-xl bg-violet-600 text-white text-sm font-bold hover:bg-violet-700 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {parsing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Parsing JD…
            </>
          ) : parsedJD ? (
            <>
              <RefreshCw className="w-4 h-4" /> Re-parse JD
            </>
          ) : (
            <>
              <FileSearch className="w-4 h-4" /> Parse Job Description
            </>
          )}
        </button>
      </div>
    </div>
  );
}
