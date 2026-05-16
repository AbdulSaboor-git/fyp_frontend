"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion as Motion, AnimatePresence } from "framer-motion";
import {
  Bookmark,
  BookmarkCheck,
  MapPin,
  Clock,
  DollarSign,
  ExternalLink,
  Mail,
  Search,
  X,
  Trash2,
  ArrowUpRight,
  List,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Globe,
  Sparkles,
  RefreshCw,
  LayoutGrid,
  Loader2,
} from "lucide-react";
import AutoBreadcrumb from "@/components/layout/autoBreadcrumb";
import Link from "next/link";
import { apiFetch } from "@/lib/api";

// =============================================================================
// localStorage helpers — shared with job search page
// =============================================================================

export const STORAGE_KEY = "resumeai-saved-jobs";

export function loadSavedJobs() {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function persistSavedJobs(jobs) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
}

// Called from job search page when user clicks save/unsave
export function saveJobToStorage(job) {
  const current = loadSavedJobs();
  if (current.some((j) => j.id === job.id)) return;
  persistSavedJobs([
    { ...job, savedAt: new Date().toISOString(), applied: false },
    ...current,
  ]);
}

export function unsaveJobFromStorage(jobId) {
  persistSavedJobs(loadSavedJobs().filter((j) => j.id !== jobId));
}

export function isJobSaved(jobId) {
  return loadSavedJobs().some((j) => j.id === jobId);
}

export function markJobAppliedInStorage(jobId) {
  persistSavedJobs(
    loadSavedJobs().map((j) =>
      j.id === jobId
        ? { ...j, applied: true, appliedAt: new Date().toISOString() }
        : j
    )
  );
}

// Merge a fresh DB list into localStorage.
// - DB entries take precedence for applied/notes status.
// - localStorage-only entries are kept (optimistic saves not yet synced).
export function mergeDbIntoStorage(dbSavedJobs) {
  const local = loadSavedJobs();
  const dbMap = new Map(dbSavedJobs.map((s) => [s.job.id, s]));
  const localMap = new Map(local.map((j) => [j.id, j]));

  const merged = [];

  // All DB entries first (canonical order)
  for (const s of dbSavedJobs) {
    const localEntry = localMap.get(s.job.id);
    merged.push({
      // DB job data
      ...s.job,
      // Merge save-level metadata
      savedJobId: s.id,
      savedAt: s.savedAt,
      applied: !!s.appliedAt,
      appliedAt: s.appliedAt ?? null,
      applyMethod: s.applyMethod ?? null,
      notes: s.notes ?? null,
      // Keep local matchScore / matchedSkills if present
      matchScore: localEntry?.matchScore ?? s.job.matchScore ?? undefined,
      matchedSkills: localEntry?.matchedSkills ?? s.job.matchedSkills ?? [],
      missingSkills: localEntry?.missingSkills ?? s.job.missingSkills ?? [],
    });
  }

  // Optimistic local-only entries not yet in DB
  for (const j of local) {
    if (!dbMap.has(j.id)) merged.push(j);
  }

  persistSavedJobs(merged);
  return merged;
}

// =============================================================================
// Auth helper
// =============================================================================
const isLoggedIn = () =>
  typeof window !== "undefined" &&
  !!localStorage.getItem("resumeai-accessToken");

// =============================================================================
// Shared pure helpers
// =============================================================================

const SCORE_COLOR = (s) =>
  s >= 75 ? "#10b981" : s >= 55 ? "#7c3aed" : s >= 40 ? "#f59e0b" : "#ef4444";

const SCORE_LABEL = (s) =>
  s >= 75
    ? "Great Match"
    : s >= 55
    ? "Good Match"
    : s >= 40
    ? "Partial Match"
    : "Low Match";

function fmtSalary(min, max, currency, period) {
  if (!min && !max) return null;
  const sym = currency === "GBP" ? "£" : currency === "EUR" ? "€" : "$";
  const per = period === "annual" ? "/yr" : "/mo";
  const fmtNum = (n) =>
    n >= 1000 ? `${sym}${(n / 1000).toFixed(0)}k` : `${sym}${n}`;
  if (min && max) return `${fmtNum(min)} – ${fmtNum(max)}${per}`;
  if (min) return `${fmtNum(min)}+${per}`;
  return `Up to ${fmtNum(max)}${per}`;
}

function timeAgo(dateStr) {
  if (!dateStr) return null;
  const diff = Date.now() - new Date(dateStr).getTime();
  const d = Math.floor(diff / 86400000);
  if (d === 0) return "Today";
  if (d === 1) return "Yesterday";
  if (d < 7) return `${d}d ago`;
  if (d < 30) return `${Math.floor(d / 7)}w ago`;
  return `${Math.floor(d / 30)}mo ago`;
}

function getInitials(name = "") {
  return name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
}

// =============================================================================
// Sub-components
// =============================================================================

function SourceBadge({ source }) {
  const cfg = {
    adzuna: { label: "Adzuna", color: "bg-blue-50 text-blue-700 border-blue-200" },
    remotive: { label: "Remotive", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
    themuse: { label: "The Muse", color: "bg-violet-50 text-violet-700 border-violet-200" },
    linkedin: { label: "LinkedIn", color: "bg-sky-50 text-sky-700 border-sky-200" },
  }[source] ?? { label: source ?? "Job Board", color: "bg-gray-50 text-gray-700 border-gray-200" };

  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${cfg.color}`}>
      {cfg.label}
    </span>
  );
}

function LocationBadge({ type }) {
  const cfg = {
    remote: "bg-emerald-50 text-emerald-700",
    hybrid: "bg-amber-50 text-amber-700",
    onsite: "bg-gray-100 text-gray-600",
  }[type?.toLowerCase()] ?? "bg-gray-100 text-gray-600";
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full capitalize ${cfg}`}>
      {type || "On-site"}
    </span>
  );
}

function MatchRing({ score, size = 44 }) {
  const color = SCORE_COLOR(score);
  const r = 16;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  return (
    <div className="relative flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 40 40" className="-rotate-90">
        <circle cx="20" cy="20" r={r} fill="none" stroke="#f3f4f6" strokeWidth="4" />
        <circle cx="20" cy="20" r={r} fill="none" stroke={color} strokeWidth="4"
          strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ - dash} />
      </svg>
      <span className="absolute text-[10px] font-black" style={{ color }}>{score}</span>
    </div>
  );
}

function StatusPill({ applied, savedAt }) {
  if (applied) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
        <CheckCircle2 className="w-3 h-3" /> Applied
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full">
      <Bookmark className="w-3 h-3" /> Saved {timeAgo(savedAt)}
    </span>
  );
}

// =============================================================================
// Saved job card
// =============================================================================

function SavedJobCard({ job, selected, onSelect, onUnsave, onApply, onMarkApplied }) {
  const salary = fmtSalary(job.salaryMin, job.salaryMax, job.salaryCurrency, job.salaryPeriod);
  const isSelected = selected?.id === job.id;

  return (
    <Motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      onClick={() => onSelect(job)}
      className={[
        "bg-white h-full rounded-2xl border-2 shadow-sm cursor-pointer transition-all duration-200 overflow-hidden group",
        isSelected
          ? "border-violet-500 shadow-md"
          : "border-gray-100 hover:border-violet-300 hover:shadow-md",
        job.applied ? "opacity-75" : "",
      ].join(" ")}
    >
      {job.applied && <div className="h-1 w-full bg-emerald-400" />}

      <div className="p-5 flex flex-col h-full justify-between">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-start gap-3 min-w-0">
            {job.companyLogo ? (
              <img src={job.companyLogo} alt={job.company}
                className="w-10 h-10 rounded-xl object-contain border border-gray-100 shrink-0 bg-gray-50" />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-100 to-sky-100 flex items-center justify-center shrink-0 text-violet-700 font-black text-sm">
                {getInitials(job.company)}
              </div>
            )}
            <div className="min-w-0">
              <h3 className="font-bold text-gray-900 text-sm leading-tight truncate">{job.title}</h3>
              <p className="text-xs text-gray-500 mt-0.5 truncate">{job.company}</p>
            </div>
          </div>

          <button
            onClick={(e) => { e.stopPropagation(); onUnsave(job.id, job.savedJobId); }}
            className="p-1.5 rounded-lg text-violet-500 hover:text-red-500 hover:bg-red-50 transition-colors shrink-0"
            title="Remove bookmark"
          >
            <BookmarkCheck className="w-4 h-4" />
          </button>
        </div>

        {/* Status + meta */}
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <StatusPill applied={job.applied} savedAt={job.savedAt} />
          <LocationBadge type={job.locationType} />
          {job.employmentType && <span className="text-xs text-gray-500">{job.employmentType}</span>}
          <SourceBadge source={job.source} />
        </div>

        {/* Location + salary */}
        <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
          <span className="flex items-center gap-1 truncate">
            <MapPin className="w-3 h-3 shrink-0" />
            {job.city || job.location || "—"}
          </span>
          {salary && (
            <span className="flex items-center gap-1 font-semibold text-gray-700 shrink-0">
              <DollarSign className="w-3 h-3" /> {salary}
            </span>
          )}
        </div>

        {/* Skills */}
        {job.skills?.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {job.skills.slice(0, 5).map((skill) => (
              <span key={skill} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">
                {skill}
              </span>
            ))}
            {job.skills.length > 5 && (
              <span className="text-xs text-gray-400">+{job.skills.length - 5}</span>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex mt-4 gap-2 pt-3 border-t border-gray-100">
          <button
            onClick={(e) => { e.stopPropagation(); onApply(job); }}
            className="flex-1 py-2 rounded-xl text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all hover:opacity-90"
            style={{ background: "linear-gradient(135deg, #7c3aed, #0ea5e9)" }}
            title={job.applied ? "View" : job.applyUrl ? "Apply Now" : job.applyEmail ? "Apply via Email" : "View Job"}
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
            {job.applied ? "View" : job.applyUrl ? "Apply Now" : job.applyEmail ? "Apply via Email" : "View Job"}
          </button>
          {!job.applied && (
            <button
              onClick={(e) => { e.stopPropagation(); onMarkApplied(job.id, job.savedJobId); }}
              className="px-3 py-2 rounded-xl border-2 border-gray-200 text-gray-600 text-xs font-bold hover:border-emerald-300 hover:text-emerald-700 hover:bg-emerald-50 transition-all flex items-center gap-1.5"
              title="Mark as Applied"
            >
              <CheckCircle2 className="w-3.5 h-3.5" /> Applied
            </button>
          )}
        </div>
      </div>
    </Motion.div>
  );
}

// =============================================================================
// Detail panel
// =============================================================================

function JobDetailPanel({ job, onUnsave, onApply, onMarkApplied }) {
  const [descExpanded, setDescExpanded] = useState(false);
  const salary = fmtSalary(job.salaryMin, job.salaryMax, job.salaryCurrency, job.salaryPeriod);

  return (
    <Motion.div
      key={job.id}
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.25 }}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden h-full flex flex-col"
    >
      {job.applied && <div className="h-1.5 w-full bg-emerald-400" />}

      <div className="p-6 border-b border-gray-100">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-start gap-4 min-w-0">
            {job.companyLogo ? (
              <img src={job.companyLogo} alt={job.company}
                className="w-14 h-14 rounded-2xl object-contain border border-gray-100 bg-gray-50 shrink-0" />
            ) : (
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-100 to-sky-100 flex items-center justify-center text-violet-700 font-black text-lg shrink-0">
                {getInitials(job.company)}
              </div>
            )}
            <div className="min-w-0">
              <h2 className="font-black text-gray-900 text-xl leading-tight">{job.title}</h2>
              <p className="text-gray-600 font-semibold mt-1">{job.company}</p>
            </div>
          </div>

          {job.matchScore !== undefined && (
            <div className="text-center shrink-0">
              <MatchRing score={job.matchScore} size={56} />
              <p className="text-xs font-bold mt-1" style={{ color: SCORE_COLOR(job.matchScore) }}>
                {SCORE_LABEL(job.matchScore)}
              </p>
            </div>
          )}
        </div>

        {/* Meta chips */}
        <div className="flex flex-wrap gap-2 mb-4">
          <StatusPill applied={job.applied} savedAt={job.savedAt} />
          <LocationBadge type={job.locationType} />
          {job.employmentType && (
            <span className="text-xs bg-gray-100 text-gray-700 px-2.5 py-1 rounded-full font-medium">
              {job.employmentType}
            </span>
          )}
          {job.experienceLevel && (
            <span className="text-xs bg-gray-100 text-gray-700 px-2.5 py-1 rounded-full font-medium">
              {job.experienceLevel}
            </span>
          )}
          <SourceBadge source={job.source} />
        </div>

        {/* Details grid */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          {[
            job.location && { icon: MapPin, label: "Location", value: job.location },
            salary && { icon: DollarSign, label: "Salary", value: salary },
            job.postedAt && { icon: Clock, label: "Posted", value: timeAgo(job.postedAt) },
            job.savedAt && { icon: Bookmark, label: "Saved", value: timeAgo(job.savedAt) },
          ]
            .filter(Boolean)
            .map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="bg-gray-50 rounded-xl px-3 py-2.5">
                  <p className="text-xs text-gray-400 mb-0.5">{item.label}</p>
                  <p className="text-sm font-bold text-gray-800 truncate flex items-center gap-1.5">
                    <Icon className="w-3.5 h-3.5 shrink-0 text-gray-400" />
                    {item.value}
                  </p>
                </div>
              );
            })}
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={() => onApply(job)}
            disabled={!job.applyUrl && !job.applyEmail && !job.url}
            className="flex-1 py-3 rounded-xl text-white text-sm font-bold flex items-center justify-center gap-2 transition-all hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ background: "linear-gradient(135deg, #7c3aed, #0ea5e9)" }}
          >
            {job.applyUrl ? (
              <><ArrowUpRight className="w-4 h-4" /> Apply Now</>
            ) : job.applyEmail ? (
              <><Mail className="w-4 h-4" /> Apply via Email</>
            ) : job.url ? (
              <><ExternalLink className="w-4 h-4" /> View Job</>
            ) : (
              <><ExternalLink className="w-4 h-4" /> No Link Available</>
            )}
          </button>

          {!job.applied ? (
            <button
              onClick={() => onMarkApplied(job.id, job.savedJobId)}
              className="px-4 py-3 rounded-xl border-2 border-gray-200 text-sm font-bold text-gray-700 hover:border-emerald-300 hover:text-emerald-700 hover:bg-emerald-50 transition-all flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" /> Mark Applied
            </button>
          ) : (
            <button
              onClick={() => onUnsave(job.id, job.savedJobId)}
              className="px-4 py-3 rounded-xl border-2 border-red-100 text-sm font-bold text-red-500 hover:bg-red-50 transition-all flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" /> Remove
            </button>
          )}
        </div>
      </div>

      {/* Matched / missing skills */}
      {(job.matchedSkills?.length > 0 || job.missingSkills?.length > 0) && (
        <div className="px-6 py-4 border-b border-gray-100 space-y-3">
          {job.matchedSkills?.length > 0 && (
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">✓ Matched Skills</p>
              <div className="flex flex-wrap gap-1.5">
                {job.matchedSkills.map((s) => (
                  <span key={s} className="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full font-medium">{s}</span>
                ))}
              </div>
            </div>
          )}
          {job.missingSkills?.length > 0 && (
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">✗ Skills to Add</p>
              <div className="flex flex-wrap gap-1.5">
                {job.missingSkills.map((s) => (
                  <span key={s} className="text-xs bg-red-50 text-red-600 px-2.5 py-1 rounded-full font-medium">{s}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Description */}
      <div className="px-6 py-4 flex-1 overflow-auto">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-gray-900 text-sm">Job Description</h3>
          <button
            onClick={() => setDescExpanded((e) => !e)}
            className="text-xs text-violet-600 font-semibold hover:underline"
          >
            {descExpanded ? "Show less" : "Show more"}
          </button>
        </div>
        <p className={`text-sm text-gray-600 leading-relaxed whitespace-pre-line ${descExpanded ? "" : "line-clamp-8"}`}>
          {job.description || "No description available."}
        </p>
        {job.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-4">
            {job.tags.map((t) => (
              <span key={t} className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{t}</span>
            ))}
          </div>
        )}
      </div>
    </Motion.div>
  );
}

// =============================================================================
// Sort / filter constants
// =============================================================================

const SORT_OPTIONS = [
  { value: "savedAt", label: "Date Saved" },
  { value: "postedAt", label: "Date Posted" },
  { value: "matchScore", label: "Match Score" },
  { value: "company", label: "Company" },
];

const STATUS_OPTIONS = [
  { value: "all", label: "All" },
  { value: "saved", label: "Not Applied" },
  { value: "applied", label: "Applied" },
];

// =============================================================================
// Main page
// =============================================================================

export default function BookmarksPage() {
  const router = useRouter();

  // UI state
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("savedAt");
  const [view, setView] = useState("grid");
  const [toast, setToast] = useState(null);

  // Sync state
  const [syncing, setSyncing] = useState(false);        // background DB fetch in progress
  const [syncError, setSyncError] = useState(null);     // non-fatal — we still show local data
  const syncedRef = useRef(false);                      // prevent double-fetch in StrictMode

  // ─── Step 1: Immediately render from localStorage ────────────────────────
  useEffect(() => {
    setJobs(loadSavedJobs());
  }, []);

  // ─── Step 2: Hydrate from DB in background (logged-in only) ─────────────
  useEffect(() => {
    if (!isLoggedIn() || syncedRef.current) return;
    syncedRef.current = true;

    const fetchAllPages = async () => {
      setSyncing(true);
      setSyncError(null);

      try {
        // Fetch page 1 to learn totalPages, then fetch the rest in parallel
        const firstRes = await apiFetch("/jobs/saved?page=1");
        const firstData = await firstRes.json();
        if (!firstData.success) throw new Error(firstData.message || "Failed to load saved jobs.");

        let allSaved = [...firstData.saved];
        const { totalPages } = firstData.pagination;

        if (totalPages > 1) {
          const remaining = Array.from({ length: totalPages - 1 }, (_, i) =>
            apiFetch(`/jobs/saved?page=${i + 2}`)
              .then((r) => r.json())
              .then((d) => (d.success ? d.saved : []))
          );
          const pages = await Promise.all(remaining);
          allSaved = [...allSaved, ...pages.flat()];
        }

        // Merge DB data into localStorage and update React state
        const merged = mergeDbIntoStorage(allSaved);
        setJobs(merged);

        // Keep selectedJob in sync if it was already open
        setSelectedJob((prev) =>
          prev ? merged.find((j) => j.id === prev.id) ?? null : null
        );
      } catch (err) {
        // Non-fatal: we still show what's in localStorage
        setSyncError("Could not sync with server. Showing cached jobs.");
      } finally {
        setSyncing(false);
      }
    };

    fetchAllPages();
  }, []);

  // ─── Toast helper ─────────────────────────────────────────────────────────
  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  // ─── Unsave ───────────────────────────────────────────────────────────────
  const handleUnsave = useCallback(
    async (jobId, savedJobId) => {
      // 1. Optimistic local update
      unsaveJobFromStorage(jobId);
      setJobs((prev) => prev.filter((j) => j.id !== jobId));
      setSelectedJob((prev) => (prev?.id === jobId ? null : prev));

      // 2. Sync to DB (fire-and-forget; local is already updated)
      if (isLoggedIn() && savedJobId) {
        apiFetch(`/jobs/saved/${savedJobId}`, { method: "DELETE" }).catch(() => {
          showToast("Could not sync removal with server.", "error");
        });
      }

      showToast("Job removed from bookmarks");
    },
    [showToast]
  );

  // ─── Mark applied ─────────────────────────────────────────────────────────
  const handleMarkApplied = useCallback(
    async (jobId, savedJobId) => {
      // 1. Optimistic local update
      markJobAppliedInStorage(jobId);
      const now = new Date().toISOString();
      const updater = (j) =>
        j.id === jobId ? { ...j, applied: true, appliedAt: now } : j;
      setJobs((prev) => prev.map(updater));
      setSelectedJob((prev) => (prev?.id === jobId ? { ...prev, applied: true, appliedAt: now } : prev));

      // 2. Sync to DB
      if (isLoggedIn() && savedJobId) {
        apiFetch(`/jobs/saved/${savedJobId}/apply`, {
          method: "PATCH",
          body: JSON.stringify({ applyMethod: "manual" }),
        }).catch(() => {
          showToast("Could not sync with server.", "error");
        });
      }

      showToast("Marked as applied!", "success");
    },
    [showToast]
  );

  // ─── Apply / open link ────────────────────────────────────────────────────
  const handleApply = useCallback(
    (job) => {
      if (job.applyUrl) {
        window.open(job.applyUrl, "_blank", "noopener,noreferrer");
      } else if (job.applyEmail) {
        window.open(
          `mailto:${job.applyEmail}?subject=Application for ${encodeURIComponent(job.title)} at ${encodeURIComponent(job.company)}`,
          "_blank"
        );
      } else if (job.url) {
        window.open(job.url, "_blank", "noopener,noreferrer");
      }
      if (!job.applied) handleMarkApplied(job.id, job.savedJobId);
    },
    [handleMarkApplied]
  );

  // ─── Clear all ────────────────────────────────────────────────────────────
  const handleClearAll = useCallback(async () => {
    if (!confirm("Remove all saved jobs? This cannot be undone.")) return;

    // Optimistic
    const snapshot = loadSavedJobs();
    persistSavedJobs([]);
    setJobs([]);
    setSelectedJob(null);
    showToast("All bookmarks cleared");

    // Sync each to DB in background
    if (isLoggedIn()) {
      const deletes = snapshot
        .filter((j) => j.savedJobId)
        .map((j) =>
          apiFetch(`/jobs/saved/${j.savedJobId}`, { method: "DELETE" }).catch(() => {})
        );
      await Promise.allSettled(deletes);
    }
  }, [showToast]);

  // ─── Manual re-sync ───────────────────────────────────────────────────────
  const handleRefresh = useCallback(() => {
    syncedRef.current = false;
    setJobs(loadSavedJobs());
    // Re-trigger the DB sync effect
    setSyncing(false);
    setSyncError(null);
    // Force re-run by toggling a dummy flag — simplest approach is direct call
    if (!isLoggedIn()) return;
    setSyncing(true);
    apiFetch("/jobs/saved?page=1")
      .then((r) => r.json())
      .then(async (firstData) => {
        if (!firstData.success) throw new Error();
        let allSaved = [...firstData.saved];
        const { totalPages } = firstData.pagination;
        if (totalPages > 1) {
          const pages = await Promise.all(
            Array.from({ length: totalPages - 1 }, (_, i) =>
              apiFetch(`/jobs/saved?page=${i + 2}`).then((r) => r.json()).then((d) => d.saved ?? [])
            )
          );
          allSaved = [...allSaved, ...pages.flat()];
        }
        const merged = mergeDbIntoStorage(allSaved);
        setJobs(merged);
        setSelectedJob((prev) => (prev ? merged.find((j) => j.id === prev.id) ?? null : null));
      })
      .catch(() => setSyncError("Sync failed. Showing cached data."))
      .finally(() => setSyncing(false));
  }, []);

  // ─── Derived list ─────────────────────────────────────────────────────────
  const filtered = jobs
    .filter((j) => {
      const term = search.toLowerCase();
      const matchesSearch =
        !term ||
        j.title?.toLowerCase().includes(term) ||
        j.company?.toLowerCase().includes(term) ||
        j.location?.toLowerCase().includes(term) ||
        j.skills?.some((s) => s.toLowerCase().includes(term));
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "applied" && j.applied) ||
        (statusFilter === "saved" && !j.applied);
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      if (sortBy === "savedAt")    return new Date(b.savedAt) - new Date(a.savedAt);
      if (sortBy === "postedAt")   return new Date(b.postedAt || 0) - new Date(a.postedAt || 0);
      if (sortBy === "matchScore") return (b.matchScore ?? 0) - (a.matchScore ?? 0);
      if (sortBy === "company")    return (a.company ?? "").localeCompare(b.company ?? "");
      return 0;
    });

  // ─── Stats ────────────────────────────────────────────────────────────────
  const totalSaved   = jobs.length;
  const totalApplied = jobs.filter((j) => j.applied).length;
  const withMatch    = jobs.filter((j) => j.matchScore !== undefined);
  const avgMatch =
    withMatch.length > 0
      ? Math.round(withMatch.reduce((s, j) => s + j.matchScore, 0) / withMatch.length)
      : null;

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#fafafa] pb-16">
      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        <AutoBreadcrumb />

        {/* Page header */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="inline-flex items-center gap-2 bg-violet-50 border border-violet-200 text-violet-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-3">
              <Bookmark className="w-3.5 h-3.5" />
              Saved Jobs
            </div>
            <h1 className="text-3xl font-black text-gray-900 tracking-tight">Bookmarks</h1>
            <p className="text-gray-500 text-sm mt-1.5">
              Track the jobs you've saved and keep tabs on your applications.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* Manual refresh */}
            <button
              onClick={handleRefresh}
              disabled={syncing}
              className="p-2 rounded-xl border border-gray-200 text-gray-500 hover:text-violet-600 hover:border-violet-300 transition-all disabled:opacity-40"
              title="Refresh from server"
            >
              {syncing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
            </button>

            <Link
              href="/tools/job-search-and-insights"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-bold hover:bg-violet-700 transition-all"
            >
              <Search className="w-4 h-4" /> Find More Jobs
            </Link>
          </div>
        </div>

        {/* Sync status indicators */}
        <AnimatePresence>
          {syncing && (
            <Motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2 text-xs text-gray-400"
            >
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Syncing with server…
            </Motion.div>
          )}
          {syncError && !syncing && (
            <Motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 text-xs font-medium px-4 py-2.5 rounded-xl"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {syncError}
              <button onClick={() => setSyncError(null)} className="ml-auto">
                <X className="w-3.5 h-3.5" />
              </button>
            </Motion.div>
          )}
        </AnimatePresence>

        {/* Stats row */}
        {totalSaved > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Saved",   value: totalSaved,               icon: Bookmark,     color: "text-violet-600", bg: "bg-violet-50" },
              { label: "Applied", value: totalApplied,             icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-50" },
              { label: "Pending", value: totalSaved - totalApplied, icon: Clock,        color: "text-amber-600",  bg: "bg-amber-50" },
              avgMatch !== null
                ? { label: "Avg Match", value: `${avgMatch}%`, icon: Sparkles, color: "text-sky-600", bg: "bg-sky-50" }
                : { label: "Sources",   value: new Set(jobs.map((j) => j.source)).size, icon: Globe, color: "text-sky-600", bg: "bg-sky-50" },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl ${stat.bg} flex items-center justify-center shrink-0`}>
                    <Icon className={`w-4 h-4 ${stat.color}`} />
                  </div>
                  <div>
                    <p className="text-2xl font-black text-gray-900 leading-none">{stat.value}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{stat.label}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Empty state */}
        {totalSaved === 0 && !syncing && (
          <Motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-24 gap-5 text-center"
          >
            <div className="w-16 h-16 rounded-2xl bg-violet-50 flex items-center justify-center">
              <Bookmark className="w-7 h-7 text-violet-400" />
            </div>
            <div>
              <p className="font-black text-gray-800 text-lg">No saved jobs yet</p>
              <p className="text-sm text-gray-400 mt-1 max-w-xs">
                When you bookmark a job from the search page it will appear here.
              </p>
            </div>
            <Link
              href="/tools/job-search-and-insights"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-violet-600 text-white text-sm font-bold hover:bg-violet-700 transition-all"
            >
              <Search className="w-4 h-4" /> Start Job Search
            </Link>
          </Motion.div>
        )}

        {/* Skeleton while syncing and no local data */}
        {totalSaved === 0 && syncing && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 animate-pulse">
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-gray-200 shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-3 bg-gray-100 rounded w-1/2" />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-3 bg-gray-100 rounded w-full" />
                  <div className="h-3 bg-gray-100 rounded w-5/6" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Controls */}
        {totalSaved > 0 && (
          <div className="flex flex-wrap gap-3 items-center">
            {/* Search */}
            <div className="relative flex-1 min-w-48">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search saved jobs…"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-violet-400 outline-none text-sm transition-all"
              />
              {search && (
                <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Status filter */}
            <div className="flex bg-gray-100 rounded-xl p-1 gap-1">
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setStatusFilter(opt.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    statusFilter === opt.value
                      ? "bg-white text-violet-700 shadow-sm"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Sort */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="pl-3 pr-8 py-2.5 rounded-xl border-2 border-gray-200 focus:border-violet-400 outline-none text-sm text-gray-700 font-medium bg-white appearance-none transition-all cursor-pointer"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>

            {/* View toggle */}
            <div className="flex gap-1">
              <button
                onClick={() => setView("grid")}
                className={`p-2 rounded-lg transition-all ${view === "grid" ? "bg-violet-100 text-violet-700" : "text-gray-400 hover:text-gray-600"}`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setView("list")}
                className={`p-2 rounded-lg transition-all ${view === "list" ? "bg-violet-100 text-violet-700" : "text-gray-400 hover:text-gray-600"}`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>

            {/* Clear all */}
            <button
              onClick={handleClearAll}
              className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all"
              title="Clear all bookmarks"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* No results after filtering */}
        {totalSaved > 0 && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
            <Search className="w-10 h-10 text-gray-300" />
            <p className="font-bold text-gray-600">No matching jobs</p>
            <p className="text-sm text-gray-400">Try a different search term or filter</p>
            <button
              onClick={() => { setSearch(""); setStatusFilter("all"); }}
              className="text-sm text-violet-600 font-semibold hover:underline flex items-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Clear filters
            </button>
          </div>
        )}

        {/* Main layout: cards + detail panel */}
        {filtered.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-5">
            <div className={view === "grid" ? "grid grid-cols-1 sm:grid-cols-2 gap-4" : "flex flex-col gap-3"}>
              <AnimatePresence>
                {filtered.map((job) => (
                  <SavedJobCard
                    key={job.id}
                    job={job}
                    selected={selectedJob}
                    onSelect={setSelectedJob}
                    onUnsave={handleUnsave}
                    onApply={handleApply}
                    onMarkApplied={handleMarkApplied}
                  />
                ))}
              </AnimatePresence>
            </div>

            <AnimatePresence>
              {selectedJob && (
                <Motion.div
                  key="detail"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="hidden lg:block"
                >
                  <div className="sticky top-20 max-h-[calc(100vh-120px)] overflow-auto rounded-2xl">
                    <JobDetailPanel
                      job={selectedJob}
                      onUnsave={handleUnsave}
                      onApply={handleApply}
                      onMarkApplied={handleMarkApplied}
                    />
                  </div>
                </Motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Mobile detail drawer */}
      <AnimatePresence>
        {selectedJob && (
          <Motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 lg:hidden"
          >
            <div className="absolute inset-0 bg-black/50" onClick={() => setSelectedJob(null)} />
            <Motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="absolute bottom-0 left-0 right-0 max-h-[90vh] overflow-auto bg-white rounded-t-3xl"
            >
              <div className="sticky top-0 bg-white flex items-center justify-between px-5 py-4 border-b">
                <span className="font-bold text-gray-900 text-sm truncate">{selectedJob.title}</span>
                <button onClick={() => setSelectedJob(null)}>
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              <JobDetailPanel
                job={selectedJob}
                onUnsave={handleUnsave}
                onApply={handleApply}
                onMarkApplied={handleMarkApplied}
              />
            </Motion.div>
          </Motion.div>
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <Motion.div
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
          >
            <div className={`flex items-center gap-3 px-5 py-3 rounded-2xl shadow-lg text-sm font-semibold ${
              toast.type === "success" ? "bg-gray-900 text-white" : "bg-red-600 text-white"
            }`}>
              {toast.type === "success"
                ? <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                : <AlertCircle className="w-4 h-4 shrink-0" />}
              {toast.message}
            </div>
          </Motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}