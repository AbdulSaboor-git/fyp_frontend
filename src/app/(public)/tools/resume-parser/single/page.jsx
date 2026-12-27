"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { History, FileText, RotateCcw, Clock } from "lucide-react";

import {
  TEMPLATES,
  DEFAULT_TEMPLATE_ID,
} from "@/resume_templates/hooks/templateRegistry";
import ImportAndParseResume from "@/components/ui/import_and_parse_resume";
import TemplateSelectorModal from "../_shared/components/templateSelectorModal";
import AutoBreadcrumb from "@/components/layout/autoBreadcrumb";
import { useResumeParserDraft } from "../_shared/hooks/useResumeParserDraft";
import { useToolGate } from "@/hooks/useToolGate";
import ToolUsageBadge from "@/components/ToolUsageBadge";
import TrialGateModal from "@/components/TrialGateModal";

// ─── Draft Banner ──────────────────────────────────────────────────────────────
function DraftBanner({ draft, onContinue, onDiscard }) {
  const updatedAt = draft?.updatedAt
    ? new Date(draft.updatedAt).toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  const name = draft?.resumeData?.contact?.name;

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
            Unsaved draft found
            {name ? ` — ${name}` : ""}
          </p>
          {updatedAt && (
            <p className="text-xs text-amber-700 mt-0.5">
              Last edited {updatedAt}
              {draft.synced && (
                <span className="ml-2 inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-full text-[10px] font-medium">
                  ✓ Synced to DB
                </span>
              )}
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
          Continue editing →
        </button>
      </div>
    </Motion.div>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────────
export default function ResumeParserSetupPage() {
  const router = useRouter();
  const { hasDraft, loadDraft, clearDraft, saveDraftImmediate } =
    useResumeParserDraft();

  const [selectedTemplate, setSelectedTemplate] = useState(DEFAULT_TEMPLATE_ID);
  const [showTemplateSelector, setShowTemplateSelector] = useState(false);
  const [draft, setDraft] = useState(null); // null = not checked yet, false = no draft
  const { gateBlocked, checkGate, closeGate, usesLeft, GUEST_LIMIT } = useToolGate("resume-parser");

  // ── Check for existing draft on mount ──
  useEffect(() => {
    if (hasDraft()) {
      setDraft(loadDraft());
    } else {
      setDraft(false);
    }
  }, []);

  // ── Pre-fill template from draft if user hasn't changed it ──
  useEffect(() => {
    if (draft?.templateId) {
      setSelectedTemplate(draft.templateId);
    }
  }, [draft]);

  // ── After parse: persist immediately then navigate ──
  const handleParsed = (resumeData, confidence) => {
    if (!checkGate()) return;
    saveDraftImmediate({
      resumeData,
      templateId: selectedTemplate,
      confidence,
      savedResumeId: null,
    });
    router.push("/tools/resume-parser/single/editor");
  };

  // ── Continue from draft ──
  const handleContinueDraft = () => {
    router.push("/tools/resume-parser/single/editor");
  };

  // ── Discard draft ──
  const handleDiscardDraft = () => {
    clearDraft();
    setDraft(false);
    setSelectedTemplate(DEFAULT_TEMPLATE_ID);
  };

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <AnimatePresence>
        {gateBlocked && (
          <TrialGateModal toolName="Resume Parser" onClose={closeGate} />
        )}
      </AnimatePresence>
      <div className="p-4 sm:p-6 lg:p-8 pb-14">
        <div className="max-w-7xl mx-auto">
          {/* ── Top bar ── */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <AutoBreadcrumb />

            <div className="flex items-center gap-3 self-start md:self-auto">
              <ToolUsageBadge usesLeft={usesLeft} GUEST_LIMIT={GUEST_LIMIT} />
              <button
                onClick={() => router.push("/tools/resume-parser/saved")}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-white/60 border border-gray-200 transition-all"
              >
                <History className="w-4 h-4" />
                Saved Resumes
              </button>
            </div>
          </div>

          {/* ── Draft banner ── */}
          <AnimatePresence>
            {draft && (
              <DraftBanner
                draft={draft}
                onContinue={handleContinueDraft}
                onDiscard={handleDiscardDraft}
              />
            )}
          </AnimatePresence>

          {/* ── Template selector modal ── */}
          <TemplateSelectorModal
            isOpen={showTemplateSelector}
            onClose={() => setShowTemplateSelector(false)}
            selectedTemplate={selectedTemplate}
            onSelectTemplate={(id) => {
              setSelectedTemplate(id);
              setShowTemplateSelector(false);
            }}
            size="lg"
          />

          {/* ── Main import UI ── */}
          <ImportAndParseResume
            selectedTemplate={selectedTemplate}
            setSelectedTemplate={setSelectedTemplate}
            setShowTemplateSelector={setShowTemplateSelector}
            handleResumeImport={handleParsed}
            allowStartWithBlank={false}
            allowTemplateSelection={true}
          />
        </div>
      </div>
    </div>
  );
}
