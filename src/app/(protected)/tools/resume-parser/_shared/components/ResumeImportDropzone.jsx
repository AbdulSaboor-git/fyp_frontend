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
import { AnimatePresence, motion as Motion } from "framer-motion";
import {
  Upload,
  FileUp,
  CheckCircle,
  AlertCircle,
  Loader2,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { normalizeParserOutput } from "../constants/schema";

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
  if (f.size > 5 * 1024 * 1024) {
    return "File must be under 5 MB.";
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
}) {
  const fileInputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState(DROPZONE_STATUS.IDLE);
  const [errorMsg, setErrorMsg] = useState("");
  const [confidence, setConfidence] = useState(null);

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
    const f = e.dataTransfer.files[0];
    if (f) handleFileSelect(f);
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

    setStatusWithCallback(DROPZONE_STATUS.PARSING);
    setErrorMsg("");
    setConfidence(null);

    try {
      const formData = new FormData();
      formData.append("resume", file);

      const res = await apiFetch("/resume/parse", {
        method: "POST",
        body: formData,
      });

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
      {label && <p className="text-sm font-semibold text-gray-700">{label}</p>}

      {/* Drop Zone */}
      <div
        onClick={() => isInteractive && fileInputRef.current?.click()}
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
          isParsing ? "opacity-80" : "",
        ].join(" ")}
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

        {/* Clear button */}
        {file && isInteractive && (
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
            {isParsing ? (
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
        {isError && errorMsg && (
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
