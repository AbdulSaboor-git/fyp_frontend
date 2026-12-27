"use client";

// =============================================================================
// ResultsToolbar.jsx — Summary bar shown at the top of RESULTS stage
//
// Displays: resume name + stats, and action buttons:
//   Save (DB), Print, Export PDF, Edit toggle, Template, New
// =============================================================================

import {
  CheckCircle2,
  Pencil,
  LayoutTemplate,
  Download,
  RefreshCw,
  Printer,
  BookmarkPlus,
  BookmarkCheck,
  Loader2,
} from "lucide-react";

export default function ResultsToolbar({
  resumeName,
  changedCount,
  keywordsCount,
  scoreDelta,
  showEditForm,
  onToggleEdit,
  onTemplate,
  onSave,
  onPrint,
  onExportPdf,
  onNew,
  saving,
  exporting,
  isSaved,
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        {/* Identity + stats */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-green-50 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5 text-green-600" />
          </div>
          <div className="min-w-0">
            <h2 className="font-black text-gray-900 text-lg leading-tight truncate">
              {resumeName ? `${resumeName} — Optimised` : "Resume Optimised"}
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              {changedCount} section{changedCount !== 1 ? "s" : ""} updated
              {keywordsCount > 0 ? ` · ${keywordsCount} keywords added` : ""}
              {scoreDelta !== null
                ? ` · ATS ${scoreDelta >= 0 ? "+" : ""}${scoreDelta} pts`
                : ""}
            </p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Edit toggle */}
          <button
            onClick={onToggleEdit}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold border transition-all ${
              showEditForm
                ? "bg-violet-600 text-white border-violet-600"
                : "border-gray-200 text-gray-700 hover:bg-gray-50"
            }`}
          >
            <Pencil className="w-3.5 h-3.5" />
            {showEditForm ? "Close Editor" : "Edit Resume"}
          </button>

          {/* Template */}
          <button
            onClick={onTemplate}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold border border-gray-200 text-gray-700 hover:bg-gray-50 transition-all"
          >
            <LayoutTemplate className="w-3.5 h-3.5" />
            Template
          </button>

          {/* Save */}
          <button
            onClick={onSave}
            disabled={saving}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all disabled:opacity-50 ${
              isSaved
                ? "bg-emerald-50 text-emerald-700 border border-emerald-300 hover:bg-emerald-100"
                : "bg-indigo-600 text-white hover:bg-indigo-700"
            }`}
          >
            {saving ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving…
              </>
            ) : isSaved ? (
              <>
                <BookmarkCheck className="w-3.5 h-3.5" /> Saved
              </>
            ) : (
              <>
                <BookmarkPlus className="w-3.5 h-3.5" /> Save
              </>
            )}
          </button>

          {/* Print */}
          {/* <button
            onClick={onPrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold bg-gray-700 text-white hover:bg-gray-800 transition-all"
          >
            <Printer className="w-3.5 h-3.5" />
            Print
          </button> */}

          {/* Export PDF */}
          <button
            onClick={onExportPdf}
            disabled={exporting}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {exporting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Exporting…
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                Export PDF
              </>
            )}
          </button>

          {/* New */}
          <button
            onClick={onNew}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            New
          </button>
        </div>
      </div>
    </div>
  );
}
