"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion as Motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Briefcase,
  MapPin,
  Clock,
  DollarSign,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  Mail,
  Filter,
  X,
  Loader2,
  AlertCircle,
  ArrowUpRight,
  FileSearch,
  LayoutGrid,
  List,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  XCircle,
  User,
  Tag,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";
import AutoBreadcrumb from "@/components/layout/autoBreadcrumb";
import { useToolGate } from "@/hooks/useToolGate";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import ToolUsageBadge from "@/components/ToolUsageBadge";
import TrialGateModal from "@/components/TrialGateModal";
import ImportAndParseResume from "@/components/ui/import_and_parse_resume";
import { apiFetch } from "@/lib/api";
import {
  saveJobToStorage,
  unsaveJobFromStorage,
  loadSavedJobs,
  STORAGE_KEY,
} from "@/app/(public)/tools/job-search-and-insights/bookmarks/page";
import { IoReload } from "react-icons/io5";
import { PrimaryButton } from "@/components/ui/components";

// =============================================================================
// Constants
// =============================================================================
const MODE = { SELECT: "select", MANUAL: "manual", RESUME: "resume" };
const VIEW = { GRID: "grid", LIST: "list" };

const EXPERIENCE_LEVELS = ["", "Entry Level", "Mid Level", "Senior", "Lead"];
const EMPLOYMENT_TYPES = [
  "",
  "Full-time",
  "Part-time",
  "Contract",
  "Internship",
  "Temporary",
];
const LOCATION_TYPES = ["", "Remote", "Hybrid", "On-site"];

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
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

// Normalise a raw job object from any backend format
function normalizeJob(job) {
  return {
    ...job,
    applyUrl: job.applyUrl ?? job.apply_url ?? job.applicationUrl ?? null,
    applyEmail: job.applyEmail ?? job.apply_email ?? null,
    url: job.url ?? job.job_url ?? job.link ?? null,
    companyLogo: job.companyLogo ?? job.company_logo ?? null,
    salaryMin: job.salaryMin ?? job.salary_min ?? null,
    salaryMax: job.salaryMax ?? job.salary_max ?? null,
    salaryCurrency: job.salaryCurrency ?? job.salary_currency ?? "USD",
    salaryPeriod: job.salaryPeriod ?? job.salary_period ?? "year",
    locationType:
      job.locationType ?? job.location_type ?? (job.remote ? "remote" : null),
    postedAt: job.postedAt ?? job.posted_at ?? job.date_posted ?? null,
  };
}

// Build URLSearchParams — aligned with updated jobController.js which now reads:
//   q, page, location, country, type, level, locationType, remote (legacy)
function buildSearchParams(q, page, filters) {
  const params = new URLSearchParams({ q, page });

  if (filters.location) params.set("location", filters.location);
  if (filters.country) params.set("country", filters.country);
  if (filters.level) params.set("level", filters.level);
  if (filters.type) params.set("type", filters.type);
  if (filters.locationType) params.set("locationType", filters.locationType);

  // Keep legacy remote flag so old cached requests still work
  if (filters.locationType?.toLowerCase() === "remote") {
    params.set("remote", "true");
  }

  return params;
}

const isLoggedIn = () =>
  typeof window !== "undefined" &&
  !!localStorage.getItem("resumeai-accessToken");

// =============================================================================
// SourceBadge
// =============================================================================
function SourceBadge({ source }) {
  const cfg = {
    adzuna: {
      label: "Adzuna",
      color: "bg-blue-50 text-blue-700 border-blue-200",
    },
    remotive: {
      label: "Remotive",
      color: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    themuse: {
      label: "The Muse",
      color: "bg-violet-50 text-violet-700 border-violet-200",
    },
    linkedin: {
      label: "LinkedIn",
      color: "bg-sky-50 text-sky-700 border-sky-200",
    },
  }[source] ?? {
    label: source,
    color: "bg-gray-50 text-gray-700 border-gray-200",
  };
  return (
    <span
      className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${cfg.color}`}
    >
      {cfg.label}
    </span>
  );
}

// =============================================================================
// LocationBadge
// =============================================================================
function LocationBadge({ type }) {
  if (!type) return null;
  const cfg =
    {
      remote: "bg-emerald-50 text-emerald-700",
      hybrid: "bg-amber-50 text-amber-700",
      onsite: "bg-gray-100 text-gray-600",
      "on-site": "bg-gray-100 text-gray-600",
    }[type?.toLowerCase()] ?? "bg-gray-100 text-gray-600";
  return (
    <span
      className={`text-xs font-semibold px-2 py-0.5 rounded-full capitalize ${cfg}`}
    >
      {type}
    </span>
  );
}

// =============================================================================
// MatchRing
// =============================================================================
function MatchRing({ score, size = 44 }) {
  const color = SCORE_COLOR(score);
  const r = 16;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  return (
    <div
      className="relative flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        className="-rotate-90"
      >
        <circle
          cx="20"
          cy="20"
          r={r}
          fill="none"
          stroke="#f3f4f6"
          strokeWidth="4"
        />
        <circle
          cx="20"
          cy="20"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ - dash}
        />
      </svg>
      <span className="absolute text-[10px] font-black" style={{ color }}>
        {score}
      </span>
    </div>
  );
}

// =============================================================================
// ResumeSkillsPanel — shows extracted skills with category grouping
// =============================================================================
function ResumeSkillsPanel({ resumeData, onClose }) {
  const [expanded, setExpanded] = useState(false);

  const rawSkills = resumeData?.skills ?? [];
  // skills can be strings or {name, level} objects
  const skills = rawSkills
    .map((s) => (typeof s === "object" ? s.name : s))
    .filter(Boolean);
  const title = resumeData?.contact?.name || "Your Resume";
  const jobTitle = resumeData?.contact?.title || "";
  const experience = resumeData?.experience?.length ?? 0;
  const education = resumeData?.education?.length ?? 0;

  const visibleSkills = expanded ? skills : skills.slice(0, 18);

  return (
    <Motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white border border-gray-200 rounded-2xl p-5"
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gray-900 flex items-center justify-center shrink-0">
            <User className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="font-bold text-gray-900 text-sm">{title}</p>
            {jobTitle && <p className="text-xs text-gray-500">{jobTitle}</p>}
          </div>
        </div>
        <div className="flex items-center gap-4 text-center shrink-0">
          {experience > 0 && (
            <div>
              <p className="text-lg font-black text-gray-900">{experience}</p>
              <p className="text-xs text-gray-500">Roles</p>
            </div>
          )}
          {education > 0 && (
            <div>
              <p className="text-lg font-black text-gray-900">{education}</p>
              <p className="text-xs text-gray-500">Degrees</p>
            </div>
          )}
          <div>
            <p className="text-lg font-black text-violet-700">
              {skills.length}
            </p>
            <p className="text-xs text-gray-500">Skills</p>
          </div>
        </div>
      </div>

      {skills.length > 0 && (
        <>
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
            <Tag className="w-3 h-3" /> Extracted Skills
          </p>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {visibleSkills.map((skill) => (
              <span
                key={skill}
                className="text-xs bg-white/80 text-violet-700 border border-violet-200 px-2.5 py-1 rounded-full font-medium"
              >
                {skill}
              </span>
            ))}
            {skills.length > 18 && (
              <button
                onClick={() => setExpanded((e) => !e)}
                className="text-xs text-violet-600 font-semibold flex items-center gap-1 hover:text-violet-800 transition-colors"
              >
                {expanded ? (
                  <>
                    <ChevronUp className="w-3 h-3" /> Show less
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3 h-3" /> +{skills.length - 18}{" "}
                    more
                  </>
                )}
              </button>
            )}
          </div>
        </>
      )}
    </Motion.div>
  );
}

// =============================================================================
// JobCard
// =============================================================================
function JobCard({
  job,
  selected,
  onSelect,
  resumeMode,
  savedIds,
  onSave,
  onUnsave,
}) {
  const salary = fmtSalary(
    job.salaryMin,
    job.salaryMax,
    job.salaryCurrency,
    job.salaryPeriod,
  );
  const isSaved = savedIds.has(job.id);
  const isSelected = selected?.id === job.id;

  return (
    <Motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      onClick={() => onSelect(job)}
      className={[
        "bg-white rounded-2xl border-2 shadow-sm cursor-pointer transition-all duration-200 overflow-hidden group",
        isSelected
          ? "border-violet-500 shadow-md ring-2 ring-violet-100"
          : "border-gray-100 hover:border-violet-300 hover:shadow-md",
      ].join(" ")}
    >
      {resumeMode && job.matchScore !== undefined && (
        <div
          className="h-1 w-full"
          style={{ backgroundColor: SCORE_COLOR(job.matchScore) }}
        />
      )}

      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gray-100 border border-gray-200 flex items-center justify-center shrink-0 text-gray-700 font-bold text-sm">
              {getInitials(job.company)}
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-gray-900 text-sm leading-tight line-clamp-2">
                {job.title}
              </h3>
              <p className="text-xs text-gray-500 mt-0.5 truncate">
                {job.company}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {resumeMode && job.matchScore !== undefined && (
              <div className="flex flex-col items-center">
                <MatchRing score={job.matchScore} />
                <span
                  className="text-[9px] font-bold mt-0.5"
                  style={{ color: SCORE_COLOR(job.matchScore) }}
                >
                  {SCORE_LABEL(job.matchScore)}
                </span>
              </div>
            )}
            <button
              onClick={(e) => {
                e.stopPropagation();
                isSaved ? onUnsave(job) : onSave(job);
              }}
              className={`p-1.5 rounded-lg transition-colors ${isSaved ? "text-violet-600 bg-violet-50" : "text-gray-300 hover:text-violet-400 hover:bg-violet-50"}`}
              title={isSaved ? "Remove bookmark" : "Save job"}
            >
              {isSaved ? (
                <BookmarkCheck className="w-4 h-4" />
              ) : (
                <Bookmark className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 mb-3">
          <LocationBadge type={job.locationType} />
          {job.employmentType && (
            <span className="text-xs text-gray-500 bg-gray-50 px-2 py-0.5 rounded-full">
              {job.employmentType}
            </span>
          )}
          {job.experienceLevel && (
            <span className="text-xs text-gray-500 bg-gray-50 px-2 py-0.5 rounded-full">
              {job.experienceLevel}
            </span>
          )}
          <SourceBadge source={job.source} />
        </div>

        <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
          <span className="flex items-center gap-1 truncate">
            <MapPin className="w-3 h-3 shrink-0" />
            {job.city || job.location}
          </span>
          {salary && (
            <span className="flex items-center gap-1 font-semibold text-gray-700 shrink-0">
              <DollarSign className="w-3 h-3" /> {salary}
            </span>
          )}
        </div>

        {job.skills?.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {job.skills.slice(0, 5).map((skill) => {
              const isMatched = job.matchedSkills?.includes(skill);
              const isMissing = job.missingSkills?.includes(skill);
              return (
                <span
                  key={skill}
                  className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    isMatched
                      ? "bg-emerald-50 text-emerald-700"
                      : isMissing
                        ? "bg-red-50 text-red-600"
                        : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {skill}
                </span>
              );
            })}
            {job.skills.length > 5 && (
              <span className="text-xs text-gray-400 self-center">
                +{job.skills.length - 5}
              </span>
            )}
          </div>
        )}

        {job.postedAt && (
          <p className="text-xs text-gray-400 mt-3 flex items-center gap-1">
            <Clock className="w-3 h-3" /> {timeAgo(job.postedAt)}
          </p>
        )}
      </div>
    </Motion.div>
  );
}

// =============================================================================
// JobDetailPanel
// =============================================================================
function JobDetailPanel({
  job,
  resumeMode,
  savedIds,
  onSave,
  onUnsave,
  onApply,
  onClose,
}) {
  const [descExpanded, setDescExpanded] = useState(false);
  const salary = fmtSalary(
    job.salaryMin,
    job.salaryMax,
    job.salaryCurrency,
    job.salaryPeriod,
  );
  const isSaved = savedIds.has(job.id);

  return (
    <Motion.div
      key={job.id}
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.25 }}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden h-full flex flex-col"
    >
      <div className="p-6 border-b border-gray-100">
        {/* Close button (desktop) */}
        {onClose && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all z-10"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-start gap-4 min-w-0">
            {job.companyLogo ? (
              <img
                src={job.companyLogo}
                alt={job.company}
                className="w-14 h-14 rounded-2xl object-contain border border-gray-100 bg-gray-50 shrink-0"
              />
            ) : (
              <div className="w-14 h-14 rounded-2xl bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-700 font-bold text-lg shrink-0">
                {getInitials(job.company)}
              </div>
            )}
            <div className="min-w-0">
              <h2 className="font-black text-gray-900 text-xl leading-tight">
                {job.title}
              </h2>
              <p className="text-gray-600 font-semibold mt-1">{job.company}</p>
            </div>
          </div>

          {resumeMode && job.matchScore !== undefined && (
            <div className="text-center shrink-0">
              <MatchRing score={job.matchScore} size={56} />
              <p
                className="text-xs font-bold mt-1"
                style={{ color: SCORE_COLOR(job.matchScore) }}
              >
                {SCORE_LABEL(job.matchScore)}
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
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

        <div className="grid grid-cols-2 gap-3 mb-5">
          {[
            { icon: MapPin, label: "Location", value: job.location },
            salary && { icon: DollarSign, label: "Salary", value: salary },
            job.postedAt && {
              icon: Clock,
              label: "Posted",
              value: timeAgo(job.postedAt),
            },
            job.category && {
              icon: Briefcase,
              label: "Category",
              value: job.category,
            },
          ]
            .filter(Boolean)
            .map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="bg-gray-50 rounded-xl px-3 py-2.5"
                >
                  <p className="text-xs text-gray-400 mb-0.5">{item.label}</p>
                  <p className="text-sm font-bold text-gray-800 truncate flex items-center gap-1.5">
                    <Icon className="w-3.5 h-3.5 shrink-0 text-gray-400" />
                    {item.value}
                  </p>
                </div>
              );
            })}
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => onApply(job)}
            disabled={!job.applyUrl && !job.applyEmail && !job.url}
            className="flex-1 py-3 rounded-xl text-white text-sm font-bold flex items-center justify-center gap-2 transition-all hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ background: "#7c3aed" }}
          >
            {job.applyUrl ? (
              <>
                <ArrowUpRight className="w-4 h-4" /> Apply Now
              </>
            ) : job.applyEmail ? (
              <>
                <Mail className="w-4 h-4" /> Apply via Email
              </>
            ) : job.url ? (
              <>
                <ExternalLink className="w-4 h-4" /> View Job
              </>
            ) : (
              <>
                <ExternalLink className="w-4 h-4" /> No Link Available
              </>
            )}
          </button>
          <button
            onClick={() => (isSaved ? onUnsave(job) : onSave(job))}
            className={`px-4 py-3 rounded-xl border-2 text-sm font-bold transition-all flex items-center gap-2 ${
              isSaved
                ? "border-violet-300 text-violet-700 bg-violet-50"
                : "border-gray-200 text-gray-700 hover:border-violet-300"
            }`}
          >
            {isSaved ? (
              <BookmarkCheck className="w-4 h-4" />
            ) : (
              <Bookmark className="w-4 h-4" />
            )}
            {isSaved ? "Saved" : "Save"}
          </button>
        </div>
      </div>

      {/* Skills breakdown (resume mode) */}
      {resumeMode &&
        (job.matchedSkills?.length > 0 || job.missingSkills?.length > 0) && (
          <div className="px-6 py-4 border-b border-gray-100 space-y-3">
            {job.matchedSkills?.length > 0 && (
              <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />{" "}
                  Matched Skills ({job.matchedSkills.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {job.matchedSkills.map((s) => (
                    <span
                      key={s}
                      className="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full font-medium"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {job.missingSkills?.length > 0 && (
              <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <XCircle className="w-3.5 h-3.5 text-red-400" /> Skills to Add
                  ({job.missingSkills.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {job.missingSkills.map((s) => (
                    <span
                      key={s}
                      className="text-xs bg-red-50 text-red-600 px-2.5 py-1 rounded-full font-medium"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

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
        <p
          className={`text-sm text-gray-600 leading-relaxed whitespace-pre-line ${descExpanded ? "" : "line-clamp-8"}`}
        >
          {job.description || "No description available."}
        </p>
        {job.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-4">
            {job.tags.map((t) => (
              <span
                key={t}
                className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full"
              >
                {t}
              </span>
            ))}
          </div>
        )}
      </div>
    </Motion.div>
  );
}

// =============================================================================
// FiltersPanel
// =============================================================================
function FiltersPanel({ filters, setFilters, onReset, onApply }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4" /> Filters
        </h3>
        <button
          onClick={onReset}
          className="text-xs text-violet-600 font-semibold hover:underline"
        >
          Reset all
        </button>
      </div>

      {[
        {
          label: "Location",
          key: "location",
          placeholder: "e.g. London, Lahore",
        },
        { label: "Country", key: "country", placeholder: "e.g. GB, US, IN" },
      ].map(({ label, key, placeholder }) => (
        <div key={key} className="text-gray-600">
          <label className="text-xs font-semibold mb-1.5 block">{label}</label>
          <input
            value={filters[key]}
            onChange={(e) =>
              setFilters((f) => ({ ...f, [key]: e.target.value }))
            }
            placeholder={placeholder}
            className="w-full px-3 py-2 text-sm rounded-xl border-2 border-gray-200 focus:border-violet-400 outline-none transition-all"
            onKeyDown={(e) => e.key === "Enter" && onApply?.()}
          />
        </div>
      ))}

      {[
        { label: "Experience Level", key: "level", options: EXPERIENCE_LEVELS },
        { label: "Employment Type", key: "type", options: EMPLOYMENT_TYPES },
        {
          label: "Location Type",
          key: "locationType",
          options: LOCATION_TYPES,
        },
      ].map(({ label, key, options }) => (
        <div key={key} className="text-gray-600">
          <label className="text-xs font-semibold mb-1.5 block">{label}</label>
          <select
            value={filters[key]}
            onChange={(e) =>
              setFilters((f) => ({ ...f, [key]: e.target.value }))
            }
            className="w-full px-3 py-2 text-sm rounded-xl border-2 border-gray-200 focus:border-violet-400 outline-none bg-white transition-all"
          >
            {options.map((o) => (
              <option key={o} value={o}>
                {o === "" ? "Any" : o}
              </option>
            ))}
          </select>
        </div>
      ))}

      {onApply && (
        <button
          onClick={onApply}
          className="w-full py-2.5 rounded-xl bg-violet-600 text-white text-sm font-bold hover:bg-violet-700 transition-all"
        >
          Apply Filters
        </button>
      )}
    </div>
  );
}

// =============================================================================
// Main Page
// =============================================================================
export default function JobSearchPage() {
  const { gateBlocked, checkGate, closeGate, usesLeft, GUEST_LIMIT } = useToolGate("job-search-and-insights");
  const router = useRouter();

  const [mode, setMode] = useState(MODE.SELECT);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState({
    location: "",
    country: "",
    level: "",
    type: "",
    locationType: "",
  });
  // Keep a ref so async callbacks always read the latest filters
  const filtersRef = useRef(filters);
  useEffect(() => {
    filtersRef.current = filters;
  }, [filters]);

  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  useBodyScrollLock(Boolean(selectedJob) && typeof window !== "undefined" && window.innerWidth < 1024, () => setSelectedJob(null));
  const [loading, setLoading] = useState(false);
  const [matching, setMatching] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [savedIds, setSavedIds] = useState(new Set());
  const [resumeData, setResumeData] = useState(null);
  const [view, setView] = useState(VIEW.GRID);
  const [showFilters, setShowFilters] = useState(false);
  const searchRef = useRef(null);

  // ─── Boot ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    const local = loadSavedJobs();
    setSavedIds(new Set(local.map((j) => j.id)));

    if (!isLoggedIn()) return;
    apiFetch("/jobs/saved?page=1")
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setSavedIds((prev) => {
            const merged = new Set(prev);
            data.saved.forEach((s) => merged.add(s.job.id));
            return merged;
          });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key !== STORAGE_KEY) return;
      const updated = loadSavedJobs();
      setSavedIds(new Set(updated.map((j) => j.id)));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // ─── Manual search ────────────────────────────────────────────────────────
  const handleSearch = useCallback(
    async (pg = 1) => {
      if (!query.trim()) return;
      setLoading(true);
      setError("");
      setSelectedJob(null); // ← close detail panel on new search

      try {
        const params = buildSearchParams(query, pg, filtersRef.current);
        const res = await apiFetch(`/jobs/search?${params}`);
        const data = await res.json();
        if (!data.success) throw new Error(data.message || "Search failed.");

        setJobs((data.jobs ?? []).map(normalizeJob));
        setPagination(data.pagination);
        setPage(pg);
      } catch (err) {
        setError(err.message || "Search failed. Please try again.");
      } finally {
        setLoading(false);
      }
    },
    [query], // filtersRef is always current, no stale closure
  );

  // ─── Resume-based match ───────────────────────────────────────────────────
  const handleResumeMatch = useCallback(async (resume) => {
    if (!resume) return;
    setResumeData(resume);
    setMatching(true);
    setError("");
    setSelectedJob(null); // ← close detail panel

    const rawSkills = resume.skills ?? [];
    const skillNames = rawSkills
      .map((s) => (typeof s === "object" ? s.name : s))
      .filter(Boolean);

    const autoQuery = [resume.contact?.title || "", ...skillNames.slice(0, 15)]
      .filter(Boolean)
      .join(" ");

    setQuery(autoQuery);

    try {
      // Use filtersRef to always get latest filter values (fixes stale closure bug)
      const params = buildSearchParams(autoQuery, 1, filtersRef.current);
      const searchRes = await apiFetch(`/jobs/search?${params}`);
      const searchData = await searchRes.json();
      if (!searchData.success) throw new Error("Search failed.");

      if (!checkGate()) return;
      const jobIds = searchData.jobs.map((j) => j.id);
      const matchRes = await apiFetch("/jobs/match", {
        method: "POST",
        body: JSON.stringify({ resumeData: resume, jobIds }),
      });
      const matchData = await matchRes.json();

      if (!matchData.success) {
        setJobs(searchData.jobs.map(normalizeJob));
        setPagination(searchData.pagination);
      } else {
        const rankedJobs = matchData.rankedJobs.map((r) => ({
          ...r.job,
          matchScore: r.match_score,
          matchedSkills: r.matched_skills,
          missingSkills: r.missing_skills,
        }));
        setJobs(rankedJobs.map(normalizeJob));
        setPagination(searchData.pagination);
      }
    } catch (err) {
      setError(err.message || "Matching failed.");
    } finally {
      setMatching(false);
    }
  }, []); // filtersRef always current; resume is passed as arg

  // Re-run resume match when filters change (while in resume mode with a loaded resume)
  const handleResumeFilterApply = useCallback(() => {
    if (resumeData) {
      handleResumeMatch(resumeData);
    }
  }, [resumeData, handleResumeMatch]);

  // ─── Save ─────────────────────────────────────────────────────────────────
  const handleSave = useCallback(
    async (job) => {
      if (!isLoggedIn()) {
        router.push("/login");
        return;
      }
      saveJobToStorage(job);
      setSavedIds((prev) => new Set([...prev, job.id]));
      try {
        await apiFetch("/jobs/saved", {
          method: "POST",
          body: JSON.stringify({ jobId: job.id }),
        });
      } catch {
        /* non-fatal */
      }
    },
    [router],
  );

  // ─── Unsave ───────────────────────────────────────────────────────────────
  const handleUnsave = useCallback(async (job) => {
    if (!isLoggedIn()) return;
    unsaveJobFromStorage(job.id);
    setSavedIds((prev) => {
      const n = new Set(prev);
      n.delete(job.id);
      return n;
    });
    try {
      const res = await apiFetch("/jobs/saved?page=1");
      const data = await res.json();
      const saved = data.saved?.find((s) => s.job.id === job.id);
      if (saved)
        await apiFetch(`/jobs/saved/${saved.id}`, { method: "DELETE" });
    } catch {
      /* non-fatal */
    }
  }, []);

  // ─── Apply ────────────────────────────────────────────────────────────────
  const handleApply = useCallback(
    async (job) => {
      if (job.applyUrl) {
        window.open(job.applyUrl, "_blank", "noopener,noreferrer");
      } else if (job.applyEmail) {
        window.open(
          `mailto:${job.applyEmail}?subject=Application for ${encodeURIComponent(job.title)} at ${encodeURIComponent(job.company)}`,
          "_blank",
        );
      } else if (job.url) {
        window.open(job.url, "_blank", "noopener,noreferrer");
      }

      if (isLoggedIn() && savedIds.has(job.id)) {
        try {
          const res = await apiFetch("/jobs/saved?page=1");
          const data = await res.json();
          const saved = data.saved?.find((s) => s.job.id === job.id);
          if (saved) {
            await apiFetch(`/jobs/saved/${saved.id}/apply`, {
              method: "PATCH",
              body: JSON.stringify({
                applyMethod: job.applyUrl ? "url" : "email",
              }),
            });
          }
        } catch {
          /* non-fatal */
        }
      }
    },
    [savedIds],
  );

  // ─── Reset filters ────────────────────────────────────────────────────────
  const resetFilters = useCallback(() => {
    const empty = {
      location: "",
      country: "",
      level: "",
      type: "",
      locationType: "",
    };
    setFilters(empty);
    filtersRef.current = empty;
    setTimeout(() => {
      if (mode === MODE.RESUME && resumeData) {
        handleResumeMatch(resumeData);
      } else if (mode === MODE.MANUAL) {
        handleSearch(1);
      }
    }, 0);
  }, [mode, resumeData, handleResumeMatch, handleSearch]);

  const activeFilterCount = Object.values(filters).filter(Boolean).length;
  const savedCount = savedIds.size;

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#fafafa] pb-16">
      <AnimatePresence>
        {gateBlocked && (
          <TrialGateModal toolName="Job Search & Insights" onClose={closeGate} />
        )}
      </AnimatePresence>
      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        <AutoBreadcrumb />

        {/* Page header */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-2">
              Tech Job Search
            </p>
            <h1 className="text-3xl font-black text-gray-900 tracking-tight">
              Find Your Next Role
            </h1>
            <p className="text-gray-500 text-sm mt-1.5 max-w-xl">
              Search across Adzuna, Remotive, The Muse, and LinkedIn. Use Resume
              Mode to rank results by how well they match your profile.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0 flex-wrap">
            <ToolUsageBadge usesLeft={usesLeft} GUEST_LIMIT={GUEST_LIMIT} />
            <Link
              href="/tools/job-search-and-insights/bookmarks"
              className="relative inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-gray-200 bg-white text-sm font-bold text-gray-700 hover:border-violet-300 hover:text-violet-700 transition-all shrink-0"
            >
            <Bookmark className="w-4 h-4" />
            Saved Jobs
            {savedCount > 0 && (
              <span className="absolute -top-2 -right-2 min-w-[20px] h-5 px-1 rounded-full bg-violet-600 text-white text-[10px] font-black flex items-center justify-center">
                {savedCount > 99 ? "99+" : savedCount}
              </span>
            )}
            </Link>
          </div>
        </div>

        {/* Mode select */}
        <AnimatePresence mode="wait">
          {mode === MODE.SELECT && (
            <Motion.div
              key="select"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-3xl"
            >
              {[
                {
                  id: MODE.MANUAL,
                  icon: Search,
                  title: "Manual Search",
                  desc: "Search by job title, skills, or keywords. Filter by location, level, and type.",
                  color: "#7c3aed",
                  bg: "#ede9fe",
                  cta: "Start Searching",
                },
                {
                  id: MODE.RESUME,
                  icon: FileSearch,
                  title: "Resume-based Search",
                  desc: "Upload or pick a saved resume. Jobs are automatically ranked by how well they match your skills.",
                  color: "#0ea5e9",
                  bg: "#e0f2fe",
                  cta: "Use My Resume",
                },
              ].map((opt) => {
                const Icon = opt.icon;
                return (
                  <Motion.button
                    key={opt.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setMode(opt.id)}
                    className="text-left bg-white rounded-2xl border-2 border-gray-100 shadow-sm p-7 hover:border-violet-300 hover:shadow-md transition-all group"
                  >
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center mb-5 transition-transform group-hover:scale-110"
                      style={{ backgroundColor: opt.bg }}
                    >
                      <Icon className="w-6 h-6" style={{ color: opt.color }} />
                    </div>
                    <h2 className="font-black text-gray-900 text-lg mb-2">
                      {opt.title}
                    </h2>
                    <p className="text-sm text-gray-500 leading-relaxed mb-5">
                      {opt.desc}
                    </p>
                    <span
                      className="inline-flex items-center gap-2 text-sm font-bold transition-all group-hover:gap-3"
                      style={{ color: opt.color }}
                    >
                      {opt.cta} <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </Motion.button>
                );
              })}
            </Motion.div>
          )}

          {/* Resume mode setup */}
          {mode === MODE.RESUME && !resumeData && (
            <Motion.div
              key="resume-setup"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="max-w-xl"
            >
              <div className="flex items-center gap-3 mb-5">
                <button
                  onClick={() => setMode(MODE.SELECT)}
                  className="text-sm text-gray-500 hover:text-gray-700 font-medium flex items-center gap-1"
                >
                  ← Back
                </button>
                <span className="text-sm text-gray-400">
                  Resume-based Job Search
                </span>
              </div>
              <ImportAndParseResume
                handleResumeImport={handleResumeMatch}
                title="Job Search with Resume"
                subtitle="Upload a resume to find jobs that match your skills"
              />
            </Motion.div>
          )}

          {/* Search results */}
          {(mode === MODE.MANUAL || (mode === MODE.RESUME && resumeData)) && (
            <Motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-5"
            >
              {/* Search bar row */}
              <div className="flex gap-3 items-center flex-wrap">
                {mode === MODE.RESUME ? (
                  <PrimaryButton
                    onClick={() => {
                      setMode(MODE.RESUME);
                      setResumeData(null);
                      setJobs([]);
                      setSelectedJob(null);
                    }}
                    className="text-sm font-medium flex items-center gap-2 max-w-fit shrink-0"
                  >
                    <IoReload /> Change Resume
                  </PrimaryButton>
                ) : (
                  <button
                    onClick={() => {
                      setMode(MODE.SELECT);
                      setJobs([]);
                      setSelectedJob(null);
                    }}
                    className="text-sm text-gray-600 hover:text-gray-700 font-medium shrink-0"
                  >
                    ← Back
                  </button>
                )}

                <div className="flex-1 flex gap-2 min-w-0">
                  {mode === MODE.MANUAL && (
                    <div className="relative flex-1 min-w-0">
                      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        ref={searchRef}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSearch(1)}
                        placeholder="Search jobs, skills, or companies…"
                        className="w-full pl-10 pr-4 py-3 rounded-xl border-2 text-gray-600 border-gray-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-100 outline-none text-sm transition-all"
                      />
                    </div>
                  )}
                  {mode === MODE.MANUAL && (
                    <button
                      onClick={() => handleSearch(1)}
                      disabled={loading || !query.trim()}
                      className="px-5 py-3 rounded-xl bg-violet-600 text-white text-sm font-bold hover:bg-violet-700 transition-all disabled:opacity-40 flex items-center gap-2 shrink-0"
                    >
                      {loading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Search className="w-4 h-4" />
                      )}
                      Search
                    </button>
                  )}
                  <button
                    onClick={() => setShowFilters((f) => !f)}
                    className={`relative px-4 py-3 rounded-xl border-2 text-sm font-semibold transition-all flex items-center gap-2 shrink-0 ${
                      showFilters
                        ? "border-violet-400 text-violet-700 bg-violet-50"
                        : "border-gray-200 text-gray-600 hover:border-violet-300"
                    }`}
                  >
                    <Filter className="w-4 h-4" />
                    <span className="hidden sm:inline">Filters</span>
                    {activeFilterCount > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-violet-600 text-white text-[10px] font-black flex items-center justify-center">
                        {activeFilterCount}
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {/* Resume skills panel */}
              {mode === MODE.RESUME && resumeData && (
                <ResumeSkillsPanel resumeData={resumeData} />
              )}

              {/* Matching indicator (resume mode) */}
              {mode === MODE.RESUME && resumeData && matching && (
                <Motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 bg-sky-50 border border-sky-200 rounded-xl px-4 py-3"
                >
                  <Loader2 className="w-4 h-4 text-sky-500 animate-spin shrink-0" />
                  <p className="text-sm text-sky-700 font-medium">
                    Matching jobs to your resume…
                  </p>
                </Motion.div>
              )}

              {/* Error */}
              <AnimatePresence>
                {error && (
                  <Motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    {error}
                    <button onClick={() => setError("")} className="ml-auto">
                      <X className="w-4 h-4" />
                    </button>
                  </Motion.div>
                )}
              </AnimatePresence>

              {/* Main grid */}
              <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr_380px] gap-5">
                {/* Filters sidebar */}
                <AnimatePresence>
                  {showFilters && (
                    <Motion.div
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -16 }}
                    >
                      <FiltersPanel
                        filters={filters}
                        setFilters={setFilters}
                        onApply={() =>
                          mode === MODE.RESUME
                            ? handleResumeFilterApply()
                            : handleSearch(1)
                        }
                        onReset={resetFilters}
                      />
                    </Motion.div>
                  )}
                </AnimatePresence>

                {/* Job list */}
                <div className={showFilters ? "" : "lg:col-span-2"}>
                  {jobs.length > 0 && !loading && !matching && (
                    <div className="flex items-center justify-between mb-4">
                      <p className="text-sm text-gray-500 font-medium">
                        {pagination?.total || jobs.length} jobs found
                        {mode === MODE.RESUME && " · sorted by match score"}
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setView(VIEW.GRID)}
                          className={`p-1.5 rounded-lg ${view === VIEW.GRID ? "bg-violet-100 text-violet-700" : "text-gray-400 hover:text-gray-600"}`}
                          title="Grid view"
                        >
                          <LayoutGrid className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setView(VIEW.LIST)}
                          className={`p-1.5 rounded-lg ${view === VIEW.LIST ? "bg-violet-100 text-violet-700" : "text-gray-400 hover:text-gray-600"}`}
                          title="List view"
                        >
                          <List className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}

                  {(loading || matching) && (
                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                      <Loader2 className="w-8 h-8 text-violet-500 animate-spin" />
                      <p className="text-sm text-gray-500">
                        {matching
                          ? "Matching jobs to your resume…"
                          : "Searching across all sources…"}
                      </p>
                    </div>
                  )}

                  {!loading && !matching && jobs.length === 0 && query && (
                    <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
                      <Briefcase className="w-12 h-12 text-gray-300" />
                      <p className="font-bold text-gray-600">No jobs found</p>
                      <p className="text-sm text-gray-400">
                        Try different keywords or broaden your filters
                      </p>
                      {activeFilterCount > 0 && (
                        <button
                          onClick={resetFilters}
                          className="mt-2 text-sm text-violet-600 font-semibold hover:underline flex items-center gap-1.5"
                        >
                          <RefreshCw className="w-3.5 h-3.5" /> Clear all
                          filters
                        </button>
                      )}
                    </div>
                  )}

                  {!loading && !matching && jobs.length > 0 && (
                    <>
                      <div
                        className={
                          view === VIEW.GRID
                            ? "grid grid-cols-1 sm:grid-cols-2 gap-4"
                            : "flex flex-col gap-3"
                        }
                      >
                        {jobs.map((job) => (
                          <JobCard
                            key={job.id}
                            job={job}
                            selected={selectedJob}
                            onSelect={(j) =>
                              setSelectedJob((prev) =>
                                prev?.id === j.id ? null : j,
                              )
                            }
                            resumeMode={mode === MODE.RESUME}
                            savedIds={savedIds}
                            onSave={handleSave}
                            onUnsave={handleUnsave}
                          />
                        ))}
                      </div>

                      {pagination && pagination.totalPages > 1 && (
                        <div className="flex items-center justify-center gap-3 mt-6">
                          <button
                            onClick={() => handleSearch(page - 1)}
                            disabled={page === 1 || loading}
                            className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition-all"
                          >
                            Previous
                          </button>
                          <span className="text-sm text-gray-500">
                            Page {pagination.page} of {pagination.totalPages}
                          </span>
                          <button
                            onClick={() => handleSearch(page + 1)}
                            disabled={!pagination.hasMore || loading}
                            className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition-all"
                          >
                            Next
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Detail panel — desktop */}
                <AnimatePresence>
                  {selectedJob && (
                    <Motion.div
                      key={selectedJob.id}
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 16 }}
                      className="hidden lg:block relative"
                    >
                      <div className="sticky top-20 max-h-[calc(100vh-120px)] overflow-auto rounded-2xl">
                        <JobDetailPanel
                          job={selectedJob}
                          resumeMode={mode === MODE.RESUME}
                          savedIds={savedIds}
                          onSave={handleSave}
                          onUnsave={handleUnsave}
                          onApply={handleApply}
                          onClose={() => setSelectedJob(null)}
                        />
                      </div>
                    </Motion.div>
                  )}
                </AnimatePresence>
              </div>
            </Motion.div>
          )}
        </AnimatePresence>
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
            <div
              className="absolute inset-0 bg-black/50"
              onClick={() => setSelectedJob(null)}
            />
            <Motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="absolute bottom-0 left-0 right-0 max-h-[90vh] overflow-auto bg-white rounded-t-3xl"
            >
              <div className="sticky top-0 bg-white flex items-center justify-between px-5 py-4 border-b z-10">
                <span className="font-bold text-gray-900 text-sm truncate">
                  {selectedJob.title}
                </span>
                <button onClick={() => setSelectedJob(null)}>
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              <JobDetailPanel
                job={selectedJob}
                resumeMode={mode === MODE.RESUME}
                savedIds={savedIds}
                onSave={handleSave}
                onUnsave={handleUnsave}
                onApply={handleApply}
              />
            </Motion.div>
          </Motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
