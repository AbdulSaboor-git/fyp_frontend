"use client";

// =============================================================================
// ResumeImportDropzone.jsx — Reusable file dropzone + parse trigger
//
// Headless-ready: owns file validation, drag/drop, parse API call, and
// normalization. Parent owns status display and what to do with parsed data.
//
// Props:
//   onParsed(resumeData, confidence)  — called on successful parse
//   onError(message)                  — called on validation or parse error
//   onStatusChange(status)            — optional; 'idle'|'parsing'|'success'|'error'
//   disabled                          — disables interaction
//   label                             — optional heading label
//   compact                           — smaller variant for multi-file contexts
// =============================================================================

import { useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion as Motion } from "framer-motion";
import {
  Upload,
  FileUp,
  CheckCircle,
  AlertCircle,
  Loader2,
  X,
  FileText,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useToolGate, getToolIdFromPathname, TOOL_LABELS } from "@/hooks/useToolGate";
import TrialGateModal from "@/components/TrialGateModal";
import { normalizeParserOutput } from "../constants/schema";
const ALLOWED_EXTS = /\.(pdf|docx)$/i;

const fmtSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const ALLOWED_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const validateFile = (f) => {
  if (!ALLOWED_TYPES.includes(f.type) && !f.name.match(/\.(pdf|docx)$/i)) {
    return "Only PDF and DOCX files are supported.";
  }
  if (f.size > 4 * 1024 * 1024) {
    return "File must be under 4 MB.";
  }
  return null;
};

export const DROPZONE_STATUS = {
  IDLE: "idle",
  PARSING: "parsing",
  SUCCESS: "success",
  ERROR: "error",
};

export default function ResumeImportDropzone({
  onParsed,
  onError,
  onStatusChange,
  disabled = false,
  label,
  compact = false,
  bulkImport = false,
  maxFiles = 5,
  selectedFiles = [],
  setSelectedFiles,
}) {
  const pathname = usePathname();
  const toolId = getToolIdFromPathname(pathname);
  const { canUse, openGate, closeGate, gateBlocked, requiresLogin } = useToolGate(toolId);
  const fileInputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState(DROPZONE_STATUS.IDLE);
  const [errorMsg, setErrorMsg] = useState("");
  const [fileErrors, setFileErrors] = useState([]);
  const [confidence, setConfidence] = useState(null);

  const validateAndAddFiles = (newFiles) => {
    const errors = [];
    const valid = [];
    for (const f of newFiles) {
      if (!ALLOWED_EXTS.test(f.name)) {
        errors.push(`${f.name}: Only PDF and DOCX files are supported.`);
        continue;
      }
      if (f.size > 4 * 1024 * 1024) {
        errors.push(`${f.name}: File must be under 4 MB.`);
        continue;
      }
      valid.push(f);
    }
    if (errors.length > 0) {
      setStatusWithCallback(DROPZONE_STATUS.ERROR);
    } else {
      setStatusWithCallback(DROPZONE_STATUS.IDLE);
    }
    setFileErrors(errors);
    setSelectedFiles((prev) => [...prev, ...valid].slice(0, maxFiles));
    onError?.(errors.join(" "));
  };

  const setStatusWithCallback = (s) => {
    setStatus(s);
    onStatusChange?.(s);
  };

  const handleFileSelect = (f) => {
    const err = validateFile(f);
    if (err) {
      setErrorMsg(err);
      setStatusWithCallback(DROPZONE_STATUS.ERROR);
      setFile(null);
      onError?.(err);
      return;
    }
    setFile(f);
    setStatusWithCallback(DROPZONE_STATUS.IDLE);
    setErrorMsg("");
    setConfidence(null);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    bulkImport && validateAndAddFiles(Array.from(e.dataTransfer.files));
    const f = e.dataTransfer.files[0];
    if (f && !bulkImport) handleFileSelect(f);
  };

  const clearFile = (e) => {
    e.stopPropagation();
    setFile(null);
    setStatusWithCallback(DROPZONE_STATUS.IDLE);
    setErrorMsg("");
    setConfidence(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleParse = async () => {
    if (!file || disabled) return;

    // Smart pre-parse check: never upload or parse if login is required or this tool's limit is reached
    if (toolId && !canUse()) {
      openGate();
      return;
    }

    setStatusWithCallback(DROPZONE_STATUS.PARSING);
    setErrorMsg("");
    setConfidence(null);

    try {
      const formData = new FormData();
      formData.append("resume", file);

      const parseUrl = toolId
        ? `/resume/parse?tool=${encodeURIComponent(toolId)}`
        : "/resume/parse";
      const res = await apiFetch(parseUrl, {
        method: "POST",
        body: formData,
      });

      if (res.status === 416 || res.status === 401 || res.status === 429) {
        let errData = {};
        try { errData = await res.json(); } catch {}
        const msg =
          errData.message ||
          (res.status === 429
            ? "You've reached the free guest limit for this tool. Sign in to continue."
            : "Please sign in to use this tool.");
        setStatusWithCallback(DROPZONE_STATUS.IDLE);
        setErrorMsg(msg);
        onError?.(msg);
        openGate();
        return;
      }

      const data = await res.json();

      if (!data.success && data.parsedData === null) {
        const msg = data.message || "Parser unavailable. Try again.";
        setStatusWithCallback(DROPZONE_STATUS.ERROR);
        setErrorMsg(msg);
        onError?.(msg);
        return;
      }

      if (!data.parsedData) {
        const msg = data.message || "Parsing failed.";
        setStatusWithCallback(DROPZONE_STATUS.ERROR);
        setErrorMsg(msg);
        onError?.(msg);
        return;
      }

      const parsed = data.parsedData;
      const score = parsed?.parsing_metrics?.overall_score ?? null;
      setConfidence(score);
      setStatusWithCallback(DROPZONE_STATUS.SUCCESS);

      const normalized = normalizeParserOutput(parsed);

      // Brief success flash before handing off
      setTimeout(() => {
        onParsed?.(normalized, score);
      }, 700);
    } catch (err) {
      console.error("Parse error:", err);
      const msg = "Something went wrong. Please try again.";
      setStatusWithCallback(DROPZONE_STATUS.ERROR);
      setErrorMsg(msg);
      onError?.(msg);
    }
  };

  const isParsing = status === DROPZONE_STATUS.PARSING;
  const isSuccess = status === DROPZONE_STATUS.SUCCESS;
  const isError = status === DROPZONE_STATUS.ERROR;
  const isInteractive = !isParsing && !isSuccess && !disabled;

  const py = compact ? "py-5" : "py-8";

  return (
    <div className="space-y-3 ">
      <AnimatePresence>
        {gateBlocked && (
          <TrialGateModal
            toolName={TOOL_LABELS[toolId] || "this tool"}
            requiresLogin={requiresLogin}
            onClose={closeGate}
          />
        )}
      </AnimatePresence>
      <div className="flex gap-2 items-center justify-between">
        {label && (
          <p className="text-sm font-semibold text-gray-700">{label}</p>
        )}
        {bulkImport && (
          <p className="text-xs text-gray-400">
            {selectedFiles.length}/{maxFiles} selected
          </p>
        )}
      </div>

      {/* Drop Zone */}
      <div
        onClick={() =>
          isInteractive &&
          (bulkImport
            ? selectedFiles.length < maxFiles && fileInputRef.current?.click()
            : fileInputRef.current?.click())
        }
        onDragOver={(e) => {
          if (!isInteractive) return;
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={isInteractive ? onDrop : undefined}
        className={[
          "relative rounded-xl border-2 border-dashed transition-all duration-200",
          isInteractive ? "cursor-pointer" : "pointer-events-none",
          dragOver
            ? "border-purple-500 bg-purple-50"
            : file && !isError
              ? "border-purple-400 bg-purple-50/60"
              : isError
                ? "border-red-300 bg-red-50/30"
                : "border-gray-200 bg-gray-50 hover:border-purple-300 hover:bg-purple-50/40",
          selectedFiles.length >= maxFiles
            ? "opacity-50 pointer-events-none"
            : "",
          isParsing ? "opacity-80" : "",
        ].join(" ")}
      >
        {bulkImport ? (
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.docx"
            className="hidden"
            onChange={(e) =>
              validateAndAddFiles(Array.from(e.target.files || []))
            }
          />
        ) : (
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx"
            className="hidden"
            onChange={(e) =>
              e.target.files?.[0] && handleFileSelect(e.target.files[0])
            }
          />
        )}
        {/* Clear button */}
        {file && isInteractive && !bulkImport && (
          <button
            onClick={clearFile}
            className="absolute top-2 right-2 p-1 rounded-full bg-white shadow text-gray-400 hover:text-red-500 transition-colors z-10"
            title="Remove file"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}

        <div
          className={`flex flex-col items-center justify-center ${py} px-4 text-center gap-2`}
        >
          {/* Icon */}
          <AnimatePresence mode="wait">
            {isParsing ? (
              <Motion.div
                key="parsing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
              </Motion.div>
            ) : isSuccess ? (
              <Motion.div
                key="success"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
              >
                <CheckCircle className="w-8 h-8 text-emerald-500" />
              </Motion.div>
            ) : isError ? (
              <Motion.div
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <AlertCircle className="w-8 h-8 text-red-400" />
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

          {/* Text */}
          <AnimatePresence mode="wait">
            {bulkImport ? (
              <>
                <p className="text-sm font-semibold text-gray-600">
                  {selectedFiles.length >= maxFiles
                    ? `Maximum ${maxFiles} files selected`
                    : "Drop resumes here or click to browse"}
                </p>
                <p className="text-xs text-gray-400">
                  PDF or DOCX · max 5 MB each
                </p>
              </>
            ) : isParsing ? (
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
            ) : isSuccess ? (
              <Motion.div
                key="s-text"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-1"
              >
                <p className="text-sm font-semibold text-emerald-600">
                  Parsed successfully!
                </p>
                {confidence !== null && <ConfidenceBadge score={confidence} />}
              </Motion.div>
            ) : file ? (
              <Motion.div
                key="f-text"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-0.5"
              >
                <p className="text-sm font-semibold text-gray-700 truncate max-w-[240px]">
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
                <p className="text-xs text-gray-400">PDF or DOCX · max 5 MB</p>
              </Motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Error banner */}
      <AnimatePresence>
        {bulkImport && fileErrors.length > 0 && (
          <div className="mt-2 space-y-1">
            {fileErrors.map((err, i) => (
              <div
                key={i}
                className="text-xs text-red-600 flex items-center gap-1"
              >
                <Motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-start gap-2 text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2.5"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{err}</span>
                </Motion.div>
              </div>
            ))}
          </div>
        )}
        {!bulkImport && isError && errorMsg && (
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

      {bulkImport && selectedFiles.length > 0 && (
        <div className="mt-3 space-y-1.5">
          {selectedFiles.map((f, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between px-3 py-2 bg-gray-50 rounded-lg"
            >
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-4 h-4 text-purple-500 shrink-0" />
                <span className="text-sm text-gray-700 truncate">{f.name}</span>
                <span className="text-xs text-gray-400 shrink-0">
                  {fmtSize(f.size)}
                </span>
              </div>
              <button
                onClick={() =>
                  setSelectedFiles((p) => p.filter((_, i) => i !== idx))
                }
                className="p-1 hover:text-red-500 text-gray-400 transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Parse button */}
      {!bulkImport && (
        <button
          onClick={handleParse}
          disabled={!file || isParsing || isSuccess || disabled}
          className="w-full py-2.5 rounded-xl bg-purple-600 text-white text-sm font-semibold
          hover:bg-purple-700 active:scale-[0.98] transition-all duration-150
          disabled:opacity-40 disabled:cursor-not-allowed disabled:scale-100
          flex items-center justify-center gap-2"
        >
          {isParsing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Parsing…
            </>
          ) : (
            "Parse Resume"
          )}
        </button>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// ConfidenceBadge — exported for reuse in result headers
// ---------------------------------------------------------------------------
export function ConfidenceBadge({ score }) {
  if (score === null || score === undefined) return null;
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
        : "Low confidence";

  return (
    <div
      className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${color}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {label} · {pct}%
    </div>
  );
}
