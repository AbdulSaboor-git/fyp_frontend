"use client";

// =============================================================================
// /tools/resume-parser/bulk/results/page.jsx — Bulk Parser: Results (Step 2)
//
// Responsibilities:
//   - On first mount with window.__bulkParserFiles: init queue with those files
//   - On refresh / "Continue session": restore queue from localStorage draft
//     (File objects gone, but resumeData / status are preserved for done items)
//   - Auto-save draft after every queue state change
//   - Auto-save draft immediately when queue completes
//   - Per-card + "Save All" to DB
//   - Bulk PDF export
//   - Edit modal
//   - "Start Over" → clear draft + navigate back to setup
// =============================================================================

import { useState, useRef, useEffect, useCallback } from "react";
import { useReactToPrint } from "react-to-print";
import { motion as Motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle,
  AlertCircle,
  Loader2,
  Pencil,
  Download,
  LayoutTemplate,
  RotateCcw,
  RefreshCw,
  FileWarning,
  BookmarkPlus,
  BookmarkCheck,
  History,
  ArrowLeft,
} from "lucide-react";
import { useRouter } from "next/navigation";

import AutoBreadcrumb from "@/components/layout/autoBreadcrumb";
import {
  useParseQueue,
  FILE_STATUSES,
} from "../../_shared/hooks/useParseQueue";
import { useResumeEditor } from "../../_shared/hooks/useResumeEditor";
import { useSaveResume } from "../../_shared/hooks/useSaveResume";
import { useBulkParserDraft } from "../../_shared/hooks/useBulkParserDraft";
import { exportResumePdf } from "../../_shared/utils/exportResumePdf";
import { DEFAULT_TEMPLATE_ID } from "@/resume_templates/hooks/templateRegistry";
import { ConfidenceBadge } from "../../_shared/components/ResumeImportDropzone";
import ResumeEditForm from "../../_shared/components/ResumeEditForm";
import ResumePreview, {
  PRINT_STYLES,
} from "../../_shared/components/ResumePreview";
import TemplateSelectorModal from "../../_shared/components/templateSelectorModal";

// =============================================================================
// BulkEditModal
// =============================================================================
function BulkEditModal({ item, globalTemplate, onSave, onClose }) {
  const [localTemplate, setLocalTemplate] = useState(
    item.templateOverride || globalTemplate,
  );
  const [showTemplateSelector, setShowTemplateSelector] = useState(false);
  const [pageZoom, setPageZoom] = useState(0.65);
  const printRef = useRef(null);
  const editor = useResumeEditor(item.resumeData);

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `${editor.resumeData.contact.name || "Resume"}_${new Date().toISOString().split("T")[0]}`,
    pageStyle: `@page { size: letter; margin: 0; } @media print { body { -webkit-print-color-adjust: exact; } }`,
  });

  const handleExport = () =>
    exportResumePdf([
      {
        id: item.id,
        resumeData: editor.resumeData,
        templateId: localTemplate,
        fileName: `${editor.resumeData.contact.name || "resume"}_${item.id.slice(0, 6)}.pdf`,
      },
    ]);

  return (
    <Motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex flex-col bg-white"
    >
      <div className="flex items-center justify-between px-6 py-4 border-b bg-white shadow-sm shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-500" />
          </button>
          <div>
            <h2 className="font-bold text-gray-900 text-base">
              {editor.resumeData.contact.name || item.fileName}
            </h2>
            <p className="text-xs text-gray-500">Editing resume</p>
          </div>
          {item.confidence !== null && (
            <ConfidenceBadge score={item.confidence} />
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              onSave(item.id, editor.resumeData, localTemplate);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 transition-all"
          >
            Save Changes
          </button>
        </div>
      </div>

      <TemplateSelectorModal
        isOpen={showTemplateSelector}
        onClose={() => setShowTemplateSelector(false)}
        selectedTemplate={localTemplate}
        onSelectTemplate={setLocalTemplate}
        size="lg"
      />

      <div className="flex-1 overflow-auto">
        <div className="grid grid-cols-1 lg:grid-cols-[45%_55%] h-full pb-12">
          <div className="p-6 overflow-auto border-r">
            <ResumeEditForm
              resumeData={editor.resumeData}
              expandedSections={editor.expandedSections}
              toggleSection={editor.toggleSection}
              sectionOrder={editor.sectionOrder}
              reorderSections={editor.reorderSections}
              handlers={{
                updateField: editor.updateField,
                updateArrayItem: editor.updateArrayItem,
                updateNestedArray: editor.updateNestedArray,
                updateNestedObject: editor.updateNestedObject,
                addToArray: editor.addToArray,
                removeFromArray: editor.removeFromArray,
                addToNestedArray: editor.addToNestedArray,
                removeFromNestedArray: editor.removeFromNestedArray,
                reorderArray: editor.reorderArray,
              }}
            />
          </div>
          <div className="p-6 overflow-auto bg-gray-50">
            <ResumePreview
              resumeData={editor.resumeData}
              selectedTemplate={localTemplate}
              onChangeTemplate={() => setShowTemplateSelector(true)}
              pageZoom={pageZoom}
              onZoomChange={setPageZoom}
              printRef={printRef}
              onPrint={handlePrint}
              onExport={handleExport}
              isEditor={true}
              isEditModal={true}
              sectionOrder={editor.sectionOrder}
            />
          </div>
        </div>
      </div>
    </Motion.div>
  );
}

// =============================================================================
// StatusIcon
// =============================================================================
function StatusIcon({ status }) {
  if (status === FILE_STATUSES.DONE)
    return <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />;
  if (status === FILE_STATUSES.FAILED)
    return <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />;
  if (status === FILE_STATUSES.PARSING)
    return (
      <Loader2 className="w-5 h-5 text-purple-500 animate-spin shrink-0" />
    );
  return (
    <div className="w-5 h-5 rounded-full border-2 border-gray-300 shrink-0" />
  );
}

// =============================================================================
// RestoredBanner — shown when page was refreshed and draft was restored
// =============================================================================
function RestoredBanner({ onDismiss }) {
  return (
    <Motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className="mb-4 flex items-center justify-between gap-3 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3"
    >
      <div className="flex items-center gap-2 text-sm text-emerald-800">
        <CheckCircle className="w-4 h-4 shrink-0 text-emerald-600" />
        <span>
          <strong>Session restored</strong> — your parsed results were recovered
          from your last session.
        </span>
      </div>
      <button
        onClick={onDismiss}
        className="text-xs text-emerald-600 hover:underline shrink-0"
      >
        Dismiss
      </button>
    </Motion.div>
  );
}

// =============================================================================
// Main — Results Page
// =============================================================================
export default function BulkParserResultsPage() {
  const router = useRouter();
  const queue = useParseQueue();
  const { saveResume, saving: savingAll, AuthGate } = useSaveResume();
  const draft = useBulkParserDraft();

  const [globalTemplate, setGlobalTemplate] = useState(DEFAULT_TEMPLATE_ID);
  const [showTemplateSelector, setShowTemplateSelector] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState(null);
  const [savedIds, setSavedIds] = useState({});
  const [savingIds, setSavingIds] = useState(new Set());
  const [shouldRetryAfterLogin, setShouldRetryAfterLogin] = useState(false);
  const [showRestoredBanner, setShowRestoredBanner] = useState(false);

  // Track whether we've initialised (prevent double-init in strict mode)
  const initialised = useRef(false);

  // ── On mount: decide whether to parse fresh or restore from draft ──────────
  useEffect(() => {
    if (initialised.current) return;
    initialised.current = true;

    const files =
      typeof window !== "undefined" ? window.__bulkParserFiles : null;

    if (files?.length) {
      // Fresh run — files passed from setup page
      window.__bulkParserFiles = null;
      queue.initQueue(files);
    } else if (draft.hasDraft()) {
      // Refresh / continue session — restore from localStorage
      const saved = draft.loadDraft();
      if (saved) {
        queue.restoreFromDraft(saved.items);
        setSavedIds(saved.savedIds ?? {});
        if (saved.globalTemplate) setGlobalTemplate(saved.globalTemplate);
        setShowRestoredBanner(true);
      } else {
        // No usable draft — send back to setup
        router.replace("/tools/resume-parser/bulk");
      }
    } else {
      // Nothing — send back to setup
      router.replace("/tools/resume-parser/bulk");
    }
  }, []);

  // ── Auto-save draft on every queue change ─────────────────────────────────
  useEffect(() => {
    if (!queue.items.length) return;
    draft.saveDraft({ items: queue.items, savedIds, globalTemplate });
  }, [queue.items, savedIds, globalTemplate]);

  // ── Save immediately when queue completes ────────────────────────────────
  useEffect(() => {
    if (queue.isComplete && queue.items.length > 0) {
      draft.saveDraftImmediate({
        items: queue.items,
        savedIds,
        globalTemplate,
      });
    }
  }, [queue.isComplete]);

  // ── Keep savedIds in sync in draft ───────────────────────────────────────
  useEffect(() => {
    if (Object.keys(savedIds).length > 0) {
      draft.updateSavedIds(savedIds);
    }
  }, [savedIds]);

  // ── Retry after login ─────────────────────────────────────────────────────
  useEffect(() => {
    if (shouldRetryAfterLogin && localStorage.getItem("resumeai-accessToken")) {
      setShouldRetryAfterLogin(false);
      handleSaveAll();
    }
  }, [shouldRetryAfterLogin]);

  // ── Selection helpers ─────────────────────────────────────────────────────
  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };
  const selectAll = () =>
    setSelectedIds(new Set(queue.doneItems.map((i) => i.id)));
  const clearSelection = () => setSelectedIds(new Set());

  // ── Save one ──────────────────────────────────────────────────────────────
  const handleSaveOne = useCallback(
    async (item) => {
      setSavingIds((prev) => new Set(prev).add(item.id));
      const result = await saveResume({
        resumeData: item.resumeData,
        templateId: item.templateOverride || globalTemplate,
        source: "bulk",
      });
      if (result?.id) {
        setSavedIds((prev) => ({ ...prev, [item.id]: result.id }));
      }
      setSavingIds((prev) => {
        const next = new Set(prev);
        next.delete(item.id);
        return next;
      });
    },
    [saveResume, globalTemplate],
  );

  // ── Save all ──────────────────────────────────────────────────────────────
  const handleSaveAll = useCallback(async () => {
    const unsaved = queue.doneItems.filter((i) => !savedIds[i.id]);
    if (!unsaved.length) return;

    const isLoggedIn = !!localStorage.getItem("resumeai-accessToken");
    if (!isLoggedIn) {
      setShouldRetryAfterLogin(true);
      await handleSaveOne(unsaved[0]);
      return;
    }
    for (const item of unsaved) {
      await handleSaveOne(item);
    }
  }, [queue.doneItems, savedIds, handleSaveOne]);

  // ── Export ────────────────────────────────────────────────────────────────
  const handleExport = async (idsToExport) => {
    const itemsToExport = queue.items.filter(
      (i) =>
        idsToExport.has(i.id) &&
        i.status === FILE_STATUSES.DONE &&
        i.resumeData,
    );
    if (!itemsToExport.length) return;

    setIsExporting(true);
    setExportError(null);
    try {
      const accessToken = localStorage.getItem("resumeai-accessToken");
      const res = await fetch("/api/resume/export-batch", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          resumes: itemsToExport.map((item) => ({
            id: item.id,
            resumeData: item.resumeData,
            templateId: item.templateOverride || globalTemplate,
            fileName: `${item.resumeData?.contact?.name?.replace(/[^a-z0-9]/gi, "_") || "resume"}_${item.id.slice(0, 6)}.pdf`,
          })),
        }),
      });
      if (!res.ok) {
        const e = await res.json().catch(() => ({}));
        throw new Error(e.error || "Export failed");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `resumes_export_${Date.now()}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      setExportError(err.message);
    } finally {
      setIsExporting(false);
    }
  };

  // ── Edit save ─────────────────────────────────────────────────────────────
  const handleEditSave = (id, newResumeData, templateOverride) => {
    queue.updateResumeInGrid(id, newResumeData);
    if (templateOverride) queue.updateTemplateForItem(id, templateOverride);
    draft.updateItemInDraft(id, newResumeData, templateOverride);
    // Mark as dirty in savedIds (needs re-save)
    if (savedIds[id]) {
      setSavedIds((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
  };

  // ── Reset / Start Over ────────────────────────────────────────────────────
  const handleReset = () => {
    queue.reset();
    draft.clearDraft();
    setSelectedIds(new Set());
    setExportError(null);
    setEditingItem(null);
    setSavedIds({});
    setSavingIds(new Set());
    setShouldRetryAfterLogin(false);
    router.push("/tools/resume-parser/bulk");
  };

  // ── Empty guard (navigating here directly without files or draft) ─────────
  if (!queue.items.length && initialised.current) {
    return null; // router.replace already called in useEffect
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
      <AuthGate />

      <AnimatePresence>
        {editingItem && (
          <BulkEditModal
            item={editingItem}
            globalTemplate={globalTemplate}
            onSave={handleEditSave}
            onClose={() => setEditingItem(null)}
          />
        )}
      </AnimatePresence>

      <div className="p-4 sm:p-6 lg:p-8 pb-14">
        <div className="max-w-7xl mx-auto">
          {/* Top bar */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <AutoBreadcrumb />
            <div className="flex items-center gap-2">
              <button
                onClick={() => router.push("/tools/resume-parser/saved")}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-100 border border-gray-200 transition-all"
              >
                <History className="w-4 h-4" /> Saved Resumes
              </button>
              <button
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium text-gray-500 hover:text-gray-700 hover:bg-white border border-gray-200 transition-all"
              >
                <RotateCcw className="w-4 h-4" /> Start Over
              </button>
            </div>
          </div>

          <TemplateSelectorModal
            isOpen={showTemplateSelector}
            onClose={() => setShowTemplateSelector(false)}
            selectedTemplate={globalTemplate}
            onSelectTemplate={setGlobalTemplate}
            size="lg"
          />

          {/* Restored banner */}
          <AnimatePresence>
            {showRestoredBanner && (
              <RestoredBanner onDismiss={() => setShowRestoredBanner(false)} />
            )}
          </AnimatePresence>

          {/* Action bar */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm px-5 py-4 mb-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              {/* Status summary */}
              <div className="flex items-center gap-4 flex-wrap">
                <div className="flex items-center gap-1.5 text-sm">
                  {queue.isRunning && (
                    <Loader2 className="w-4 h-4 text-purple-500 animate-spin" />
                  )}
                  {queue.isComplete && !queue.hasFailures && (
                    <CheckCircle className="w-4 h-4 text-emerald-500" />
                  )}
                  {queue.isComplete && queue.hasFailures && (
                    <FileWarning className="w-4 h-4 text-amber-500" />
                  )}
                  <span className="font-semibold text-gray-700">
                    {queue.isRunning
                      ? "Parsing…"
                      : queue.isComplete
                        ? "Complete"
                        : "Processing"}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-500">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    {queue.counts.done} done
                  </span>
                  {queue.counts.parsing > 0 && (
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-purple-400" />
                      {queue.counts.parsing} parsing
                    </span>
                  )}
                  {queue.counts.queued > 0 && (
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-gray-300" />
                      {queue.counts.queued} queued
                    </span>
                  )}
                  {queue.counts.failed > 0 && (
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-red-400" />
                      {queue.counts.failed} failed
                    </span>
                  )}
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2 flex-wrap">
                {queue.hasFailures && (
                  <button
                    onClick={queue.retryFailed}
                    disabled={queue.isRunning}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-amber-300 bg-amber-50 text-amber-700 text-sm font-medium hover:bg-amber-100 transition-all disabled:opacity-50"
                  >
                    <RefreshCw className="w-4 h-4" /> Retry Failed (
                    {queue.counts.failed})
                  </button>
                )}
                <button
                  onClick={() => setShowTemplateSelector(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all"
                >
                  <LayoutTemplate className="w-4 h-4" /> Template
                </button>
                {queue.doneItems.length > 0 && (
                  <>
                    <button
                      onClick={() =>
                        selectedIds.size > 0 ? clearSelection() : selectAll()
                      }
                      className="text-xs text-purple-600 font-medium px-2 py-1 hover:underline"
                    >
                      {selectedIds.size > 0 ? "Clear selection" : "Select all"}
                    </button>
                    <button
                      onClick={handleSaveAll}
                      disabled={savingAll}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-purple-300 text-purple-700 text-sm font-semibold hover:bg-purple-50 transition-all disabled:opacity-50"
                    >
                      {savingAll ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <BookmarkPlus className="w-4 h-4" />
                      )}
                      Save All
                    </button>
                    <button
                      onClick={() =>
                        handleExport(
                          selectedIds.size > 0
                            ? selectedIds
                            : new Set(queue.doneItems.map((i) => i.id)),
                        )
                      }
                      disabled={isExporting}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 transition-all disabled:opacity-50"
                    >
                      {isExporting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />{" "}
                          Exporting…
                        </>
                      ) : (
                        <>
                          <Download className="w-4 h-4" />
                          {selectedIds.size > 0
                            ? `Export ${selectedIds.size} Selected`
                            : "Export All"}
                        </>
                      )}
                    </button>
                  </>
                )}
              </div>
            </div>
            {exportError && (
              <div className="mt-3 flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {exportError}
              </div>
            )}
          </div>

          {/* Cards grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {queue.items.map((item, idx) => {
              const isDone = item.status === FILE_STATUSES.DONE;
              const isFailed = item.status === FILE_STATUSES.FAILED;
              const isSelected = selectedIds.has(item.id);
              const isSaved = !!savedIds[item.id];
              const isSavingThis = savingIds.has(item.id);

              return (
                <Motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className={[
                    "bg-white rounded-xl border-2 shadow-sm transition-all duration-200 overflow-hidden",
                    isDone && isSelected ? "border-purple-500 shadow-md" : "",
                    isDone && !isSelected
                      ? "border-gray-200 hover:border-purple-300 hover:shadow-md"
                      : "",
                    isFailed ? "border-red-200" : "",
                    !isDone && !isFailed ? "border-gray-100" : "",
                  ].join(" ")}
                >
                  {/* Card header */}
                  <div className="px-4 py-3 flex items-center gap-3 border-b border-gray-100">
                    {isDone && (
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelect(item.id)}
                        className="w-4 h-4 accent-purple-600 cursor-pointer shrink-0"
                      />
                    )}
                    <StatusIcon status={item.status} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-gray-800 truncate">
                        {isDone && item.resumeData?.contact?.name
                          ? item.resumeData.contact.name
                          : item.fileName}
                      </p>
                      {isDone && item.resumeData?.contact?.title && (
                        <p className="text-xs text-gray-500 truncate">
                          {item.resumeData.contact.title}
                        </p>
                      )}
                      {isFailed && (
                        <p className="text-xs text-red-500 truncate">
                          {item.error}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {item.isDirty && (
                        <span className="text-xs px-1.5 py-0.5 bg-amber-100 text-amber-700 rounded font-medium">
                          Edited
                        </span>
                      )}
                      {isSaved && (
                        <span className="text-xs px-1.5 py-0.5 bg-emerald-100 text-emerald-700 rounded font-medium flex items-center gap-0.5">
                          <BookmarkCheck className="w-3 h-3" /> Saved
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card body */}
                  <div className="px-4 py-3">
                    {isDone && (
                      <div className="space-y-2">
                        <ConfidenceBadge score={item.confidence} />
                        {item.resumeData?.experience?.length > 0 && (
                          <p className="text-xs text-gray-500">
                            {item.resumeData.experience.length} experience ·{" "}
                            {item.resumeData.skills?.length || 0} skills
                          </p>
                        )}
                      </div>
                    )}
                    {item.status === FILE_STATUSES.PARSING && (
                      <div className="flex items-center gap-2 text-xs text-purple-600">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" /> Parsing
                        in progress…
                      </div>
                    )}
                    {item.status === FILE_STATUSES.QUEUED && (
                      <p className="text-xs text-gray-400">Waiting in queue…</p>
                    )}
                  </div>

                  {/* Card footer */}
                  {(isDone || isFailed) && (
                    <div className="px-4 pb-3 flex items-center gap-2">
                      {isDone && (
                        <>
                          <button
                            onClick={() => setEditingItem(item)}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-purple-200 text-purple-700 text-xs font-semibold hover:bg-purple-50 transition-all"
                          >
                            <Pencil className="w-3.5 h-3.5" /> Edit
                          </button>
                          <button
                            onClick={() => handleSaveOne(item)}
                            disabled={isSavingThis || isSaved}
                            className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all disabled:opacity-50 ${isSaved ? "border border-emerald-200 text-emerald-700 bg-emerald-50" : "border border-gray-200 text-gray-600 hover:bg-gray-50"}`}
                          >
                            {isSavingThis ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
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
                          <button
                            onClick={() => handleExport(new Set([item.id]))}
                            disabled={isExporting}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 text-gray-600 text-xs font-semibold hover:bg-gray-50 transition-all disabled:opacity-50"
                          >
                            <Download className="w-3.5 h-3.5" /> Export
                          </button>
                        </>
                      )}
                      {isFailed && (
                        <button
                          onClick={() => queue.retryOne(item.id)}
                          disabled={queue.isRunning}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-amber-200 text-amber-700 text-xs font-semibold hover:bg-amber-50 transition-all disabled:opacity-50"
                        >
                          <RefreshCw className="w-3.5 h-3.5" /> Retry
                        </button>
                      )}
                    </div>
                  )}
                </Motion.div>
              );
            })}
          </div>
        </div>
      </div>

      <style jsx global>
        {PRINT_STYLES}
      </style>
    </div>
  );
}
