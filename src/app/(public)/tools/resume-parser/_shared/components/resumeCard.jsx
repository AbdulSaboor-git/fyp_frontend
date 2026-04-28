import { formatDistanceToNow } from "date-fns";
import { ExternalLink, Clock, Trash2, Loader2 } from "lucide-react";
import { motion as Motion } from "framer-motion";
import { getTemplate } from "@/resume_templates/hooks/templateRegistry";
import React from "react";
// =============================================================================
// ResumeCard
// =============================================================================
export default function ResumeCard({ resume, onOpen, onDelete, deleting }) {
  const template = getTemplate(resume.templateId);
  const updatedAt = resume.updatedAt
    ? formatDistanceToNow(new Date(resume.updatedAt), { addSuffix: true })
    : null;

  return (
    <Motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-purple-300 transition-all duration-200 overflow-hidden group"
    >
      {/* Source badge */}
      <div className="px-4 pt-3 flex items-center justify-between">
        {(resume.source === "bulk" || resume.source === "single") && (
          <span
            className={`text-xs font-medium px-2 py-0.5 rounded-full ${
              resume.source === "bulk"
                ? "bg-blue-50 text-blue-700 border border-blue-200"
                : "bg-purple-50 text-purple-700 border border-purple-200"
            }`}
          >
            {resume.source === "bulk" && "Bulk Parser"}
            {resume.source === "single" && "Single Parser"}
          </span>
        )}
        {updatedAt && (
          <span className="text-xs text-gray-400 flex items-center gap-1">
            <Clock className="w-3 h-3" /> {updatedAt}
          </span>
        )}
      </div>

      {/* Main content */}
      <div className="px-4 py-3">
        <h3 className="font-bold text-gray-900 text-base truncate">
          {resume.name}
        </h3>
        <p className="text-xs text-gray-500 mt-0.5">{template.name}</p>
      </div>

      {/* Actions */}
      <div className="px-4 pb-4 flex items-center gap-2">
        <button
          onClick={() => onOpen(resume)}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-purple-600 text-white text-xs font-semibold hover:bg-purple-700 transition-all"
        >
          <ExternalLink className="w-3.5 h-3.5" /> Open & Edit
        </button>
        <button
          onClick={() => onDelete(resume.id)}
          disabled={deleting === resume.id}
          className="p-2 rounded-lg border border-gray-200 text-gray-400 hover:text-red-500 hover:border-red-200 hover:bg-red-50 transition-all disabled:opacity-50"
          title="Delete"
        >
          {deleting === resume.id ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Trash2 className="w-4 h-4" />
          )}
        </button>
      </div>
    </Motion.div>
  );
}
