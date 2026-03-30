"use client";

import { useRef, useState } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  Upload,
  PenLine,
  X,
  CheckCircle,
  AlertCircle,
  Loader2,
  FileUp,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

// ─── tiny helper: readable file size ────────────────────────────────────────
const fmtSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

// ─── states ──────────────────────────────────────────────────────────────────
const STATUS = {
  IDLE: "idle",
  PARSING: "parsing",
  SUCCESS: "success",
  ERROR: "error",
};

export default function ResumeImportModal({ onImport, onBuildManually }) {
  const fileInputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState(STATUS.IDLE);
  const [errorMsg, setErrorMsg] = useState("");
  const [confidence, setConfidence] = useState(null); // 0-1 from parsing_metrics

  // ── file validation ───────────────────────────────────────────────────────
  const validateFile = (f) => {
    const allowed = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!allowed.includes(f.type) && !f.name.match(/\.(pdf|docx)$/i)) {
      return "Only PDF and DOCX files are supported.";
    }
    if (f.size > 5 * 1024 * 1024) {
      return "File must be under 5 MB.";
    }
    return null;
  };

  const handleFileSelect = (f) => {
    const err = validateFile(f);
    if (err) {
      setErrorMsg(err);
      setStatus(STATUS.ERROR);
      setFile(null);
      return;
    }
    setFile(f);
    setStatus(STATUS.IDLE);
    setErrorMsg("");
    setConfidence(null);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFileSelect(f);
  };

  // ── parse ─────────────────────────────────────────────────────────────────
  const handleParse = async () => {
    if (!file) return;

    setStatus(STATUS.PARSING);
    setErrorMsg("");
    setConfidence(null);

    try {
      const formData = new FormData();
      formData.append("resume", file);

      const res = await apiFetch("/resume/parse", {
        method: "POST",
        body: formData,
        // Do NOT set Content-Type — browser sets it with correct boundary
      });

      const data = await res.json();

      // Parser was down
      if (!data.success && data.parsedData === null) {
        setStatus(STATUS.ERROR);
        setErrorMsg(
          data.message || "Parser is unavailable. Try again or build manually.",
        );
        return;
      }

      const parsed = data?.parsedData;

      if (!parsed) {
        setStatus(STATUS.ERROR);
        setErrorMsg(data?.message || "Parsing failed.");
        return;
      }
      const score = parsed?.parsing_metrics?.overall_score ?? null;
      setConfidence(score);
      setStatus(STATUS.SUCCESS);
      if (parsed === null) {
        setErrorMsg(
          data.message || "Parsing failed. Try again or build manually.",
        );
        return;
      }
      // Short pause so the success state is visible before closing
      setTimeout(() => {
        onImport(normalizeParserOutput(parsed));
      }, 900);
    } catch (err) {
      console.error("Parse error:", err);
      setStatus(STATUS.ERROR);
      setErrorMsg("Something went wrong. Please try again.");
    }
  };

  // ── normalise parser JSON → page.jsx resumeData shape ────────────────────
  // The parser already matches the schema exactly, but we defensively ensure
  // every array exists so the form never crashes on undefined.map()
  const normalizeParserOutput = (parsed) => {
    const ensure = (v, fallback) => (Array.isArray(v) ? v : fallback);
    const ensureStr = (v) => (typeof v === "string" ? v : "");

    return {
      resume_id: parsed.resume_id || crypto.randomUUID(),
      source_file: parsed.source_file || null,
      contact: {
        name: ensureStr(parsed.contact?.name),
        title: ensureStr(parsed.contact?.title),
        email: ensureStr(parsed.contact?.email),
        phones: ensure(parsed.contact?.phones, []),
        location: ensureStr(parsed.contact?.location),
        profiles: ensure(parsed.contact?.profiles, []),
      },
      summary: ensureStr(parsed.summary),
      experience: ensure(parsed.experience, []),
      education: ensure(parsed.education, []),
      skills: ensure(parsed.skills, []),
      tools: ensure(parsed.tools, []),
      projects: ensure(parsed.projects, []),
      certifications: ensure(parsed.certifications, []),
      achievements: ensure(parsed.achievements, []),
      publications: ensure(parsed.publications, []),
      volunteer: ensure(parsed.volunteer, []),
      languages: ensure(parsed.languages, []),
      awards: ensure(parsed.awards, []),
      hobbies: ensure(parsed.hobbies, []),
      sections: [],
      raw_text: "",
      metadata: parsed.metadata || {},
      created_at: parsed.created_at || new Date().toISOString(),
    };
  };

  // ── confidence badge ──────────────────────────────────────────────────────
  const ConfidenceBadge = ({ score }) => {
    if (score === null) return null;
    const pct = Math.round(score * 100);
    const color =
      pct >= 80
        ? "text-emerald-600 bg-emerald-50 border-emerald-200"
        : pct >= 60
          ? "text-amber-600 bg-amber-50 border-amber-200"
          : "text-red-600 bg-red-50 border-red-200";
    const label =
      pct >= 80
        ? "High confidence"
        : pct >= 60
          ? "Review suggested"
          : "Low confidence — check fields";
    return (
      <div
        className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${color}`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-current" />
        {label} · {pct}%
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <Motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
      />

      {/* Modal */}
      <Motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 28 }}
        className="relative z-10 w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-violet-600 px-6 py-5 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold leading-tight">
                Resume Builder
              </h2>
              <p className="text-purple-200 text-sm">
                How would you like to get started?
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* ── Option A: Upload & Parse ── */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-xs font-bold">
                A
              </span>
              Import from existing resume
            </div>

            {/* Drop zone */}
            <div
              onClick={() =>
                status !== STATUS.PARSING && fileInputRef.current?.click()
              }
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={onDrop}
              className={`
                relative rounded-xl border-2 border-dashed transition-all duration-200 cursor-pointer
                ${
                  dragOver
                    ? "border-purple-500 bg-purple-50"
                    : file && status !== STATUS.ERROR
                      ? "border-purple-400 bg-purple-50/60"
                      : "border-gray-200 bg-gray-50 hover:border-purple-300 hover:bg-purple-50/40"
                }
                ${status === STATUS.PARSING ? "pointer-events-none opacity-75" : ""}
              `}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx"
                className="hidden"
                onChange={(e) =>
                  e.target.files?.[0] && handleFileSelect(e.target.files[0])
                }
              />

              <div className="flex flex-col items-center justify-center py-7 px-4 text-center gap-2">
                <AnimatePresence mode="wait">
                  {status === STATUS.PARSING ? (
                    <Motion.div
                      key="parsing"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
                    </Motion.div>
                  ) : status === STATUS.SUCCESS ? (
                    <Motion.div
                      key="success"
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                    >
                      <CheckCircle className="w-8 h-8 text-emerald-500" />
                    </Motion.div>
                  ) : file ? (
                    <Motion.div
                      key="file"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      <FileUp className="w-8 h-8 text-purple-500" />
                    </Motion.div>
                  ) : (
                    <Motion.div
                      key="idle"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      <Upload className="w-8 h-8 text-gray-400" />
                    </Motion.div>
                  )}
                </AnimatePresence>

                <AnimatePresence mode="wait">
                  {status === STATUS.PARSING ? (
                    <Motion.div
                      key="p-text"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="space-y-0.5"
                    >
                      <p className="text-sm font-semibold text-purple-700">
                        Parsing your resume…
                      </p>
                      <p className="text-xs text-gray-400">
                        This may take up to 30 seconds
                      </p>
                    </Motion.div>
                  ) : status === STATUS.SUCCESS ? (
                    <Motion.div
                      key="s-text"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="space-y-1"
                    >
                      <p className="text-sm font-semibold text-emerald-600">
                        Parsed successfully!
                      </p>
                      <ConfidenceBadge score={confidence} />
                      <p className="text-xs text-gray-400">Filling form…</p>
                    </Motion.div>
                  ) : file ? (
                    <Motion.div
                      key="f-text"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="space-y-0.5"
                    >
                      <p className="text-sm font-semibold text-gray-700 truncate max-w-[280px]">
                        {file.name}
                      </p>
                      <p className="text-xs text-gray-400">
                        {fmtSize(file.size)} · Click to change
                      </p>
                    </Motion.div>
                  ) : (
                    <Motion.div
                      key="i-text"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="space-y-0.5"
                    >
                      <p className="text-sm font-semibold text-gray-600">
                        Drop your resume here
                      </p>
                      <p className="text-xs text-gray-400">
                        PDF or DOCX · max 5 MB
                      </p>
                    </Motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Error message */}
            <AnimatePresence>
              {status === STATUS.ERROR && (
                <Motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-start gap-2 text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2.5"
                >
                  <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  <span>{errorMsg}</span>
                </Motion.div>
              )}
            </AnimatePresence>

            {/* Parse button */}
            <button
              onClick={handleParse}
              disabled={
                !file || status === STATUS.PARSING || status === STATUS.SUCCESS
              }
              className="w-full py-2.5 rounded-xl bg-purple-600 text-white text-sm font-semibold
                hover:bg-purple-700 active:scale-[0.98] transition-all duration-150
                disabled:opacity-40 disabled:cursor-not-allowed disabled:scale-100
                flex items-center justify-center gap-2"
            >
              {status === STATUS.PARSING ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Parsing…
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4" /> Parse & Fill Form
                </>
              )}
            </button>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-gray-100" />
            <span className="text-xs text-gray-400 font-medium">or</span>
            <div className="flex-1 h-px bg-gray-100" />
          </div>

          {/* ── Option B: Build manually ── */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <span className="w-5 h-5 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center text-xs font-bold">
                B
              </span>
              Build from scratch
            </div>
            <button
              onClick={onBuildManually}
              className="w-full py-2.5 rounded-xl border-2 border-gray-200 text-gray-700 text-sm font-semibold
                hover:border-purple-300 hover:bg-purple-50/50 hover:text-purple-700
                active:scale-[0.98] transition-all duration-150
                flex items-center justify-center gap-2"
            >
              <PenLine className="w-4 h-4" />
              Start with blank form
            </button>
          </div>
        </div>
      </Motion.div>
    </div>
  );
}
