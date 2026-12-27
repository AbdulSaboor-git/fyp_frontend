"use client";

// =============================================================================
// /tools/resume-parser/bulk/page.jsx — Bulk Parser: Setup (Step 1)
//
// Responsibilities:
//   - File selection + validation
//   - Template selection
//   - Draft banner (resume interrupted session from results page)
//   - On "Start Parsing" → saves draft immediately + navigates to results
// =============================================================================

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { History, RotateCcw, Clock } from "lucide-react";

import AutoBreadcrumb from "@/components/layout/autoBreadcrumb";
import ImportAndParseResume from "@/components/ui/import_and_parse_resume";
import TemplateSelectorModal from "../_shared/components/templateSelectorModal";
import { DEFAULT_TEMPLATE_ID } from "@/resume_templates/hooks/templateRegistry";
import { useBulkParserDraft } from "../_shared/hooks/useBulkParserDraft";
import { useToolGate } from "@/hooks/useToolGate";
import ToolUsageBadge from "@/components/ToolUsageBadge";
import TrialGateModal from "@/components/TrialGateModal";

const MAX_FILES = 5;

// =============================================================================
// DraftBanner
// =============================================================================
function DraftBanner({ draft, onContinue, onDiscard }) {
  const updatedAt = draft?.updatedAt
    ? new Date(draft.updatedAt).toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  const total = draft?.items?.length ?? 0;
  const done = draft?.items?.filter((i) => i.status === "done").length ?? 0;
  const saved = Object.keys(draft?.savedIds ?? {}).length;

  return (
    <Motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25 }}
      className="mb-6 flex flex-col sm:flex-row sm:items-center gap-3 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3.5"
    >
      <div className="flex items-start gap-3 flex-1 min-w-0">
        <div className="mt-0.5 w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
          <Clock className="w-4 h-4 text-amber-600" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-amber-900">
            Previous session found — {done}/{total} resumes parsed
            {saved > 0 && `, ${saved} saved`}
          </p>
          {updatedAt && (
            <p className="text-xs text-amber-700 mt-0.5">
              Last activity {updatedAt}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 sm:ml-auto">
        <button
          onClick={onDiscard}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-amber-700 hover:bg-amber-100 transition-all"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Start fresh
        </button>
        <button
          onClick={onContinue}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-semibold bg-amber-500 text-white hover:bg-amber-600 transition-all"
        >
          Continue session →
        </button>
      </div>
    </Motion.div>
  );
}

// =============================================================================
// Page
// =============================================================================
export default function BulkParserSetupPage() {
  const router = useRouter();
  const { hasDraft, loadDraft, clearDraft, saveDraftImmediate } =
    useBulkParserDraft();

  const [globalTemplate, setGlobalTemplate] = useState(DEFAULT_TEMPLATE_ID);
  const [showTemplateSelector, setShowTemplateSelector] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [draft, setDraft] = useState(null); // null = checking, false = no draft
  const { gateBlocked, checkGate, closeGate, usesLeft, GUEST_LIMIT, requiresLogin } = useToolGate("bulk-parser");

  // ── Check for existing draft on mount ──
  useEffect(() => {
    if (hasDraft()) {
      const d = loadDraft();
      setDraft(d);
      if (d?.globalTemplate) setGlobalTemplate(d.globalTemplate);
    } else {
      setDraft(false);
    }
  }, []);

  // ── Start Parsing: snapshot files → draft → navigate ──
  const handleStartParsing = () => {
    if (!selectedFiles.length) return;
    if (!checkGate()) return;

    // Save skeleton draft immediately (actual resumeData filled in results page)
    const skeletonItems = selectedFiles.map((f) => ({
      id: crypto.randomUUID(),
      fileName: f.name,
      status: "queued",
      resumeData: null,
      confidence: null,
      error: null,
      isDirty: false,
      templateOverride: null,
    }));

    saveDraftImmediate({ items: skeletonItems, savedIds: {}, globalTemplate });

    // Pass File objects via window (SPA navigation keeps the same JS context)
    if (typeof window !== "undefined") {
      window.__bulkParserFiles = selectedFiles;
    }

    router.push("/tools/resume-parser/bulk/results");
  };

  const handleContinueDraft = () =>
    router.push("/tools/resume-parser/bulk/results");

  const handleDiscardDraft = () => {
    clearDraft();
    setDraft(false);
    setGlobalTemplate(DEFAULT_TEMPLATE_ID);
    setSelectedFiles([]);
  };

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <AnimatePresence>
        {gateBlocked && (
          <TrialGateModal toolName="Bulk Resume Parser" requiresLogin={requiresLogin} onClose={closeGate} />
        )}
      </AnimatePresence>
      <div className="p-4 sm:p-6 lg:p-8 pb-14">
        <div className="max-w-7xl mx-auto">
          {/* Top bar */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <AutoBreadcrumb />
            <div className="flex items-center gap-3 self-start md:self-auto">
              <ToolUsageBadge usesLeft={usesLeft} GUEST_LIMIT={GUEST_LIMIT} requiresLogin={requiresLogin} />
              <button
                onClick={() => router.push("/tools/resume-parser/saved")}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-white/60 border border-gray-200 transition-all"
              >
                <History className="w-4 h-4" /> Saved Resumes
              </button>
            </div>
          </div>

          {/* Draft banner */}
          <AnimatePresence>
            {draft && (
              <DraftBanner
                draft={draft}
                onContinue={handleContinueDraft}
                onDiscard={handleDiscardDraft}
              />
            )}
          </AnimatePresence>

          {/* Template selector modal */}
          <TemplateSelectorModal
            isOpen={showTemplateSelector}
            onClose={() => setShowTemplateSelector(false)}
            selectedTemplate={globalTemplate}
            onSelectTemplate={(id) => {
              setGlobalTemplate(id);
              setShowTemplateSelector(false);
            }}
            size="lg"
          />

          {/* Main import UI */}
          <ImportAndParseResume
            bulkImport={true}
            maxFiles={MAX_FILES}
            allowStartWithBlank={false}
            allowTemplateSelection={true}
            selectedTemplate={globalTemplate}
            setShowTemplateSelector={setShowTemplateSelector}
            setSelectedTemplate={setGlobalTemplate}
            selectedFiles={selectedFiles}
            setSelectedFiles={setSelectedFiles}
            handleResumeImport={handleStartParsing}
          />
        </div>
      </div>
    </div>
  );
}
