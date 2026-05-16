"use client";

// =============================================================================
// /tools/resume-parser/history/page.jsx — Saved Resume History
//
// Shows saved resumes for logged-in users (from DB via useSavedResumes).
// Shows guest resumes for guests (from localStorage via useGuestResumes).
// Clicking a resume opens it in single parser results view (?id=&template=).
// =============================================================================

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion as Motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  Trash2,
  ExternalLink,
  Search,
  Clock,
  BookmarkX,
  Loader2,
  AlertCircle,
  User,
  Database,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

import Header from "@/components/layout/header";
import { BackButton, PathTrack } from "@/components/ui/components";
import { useSavedResumes } from "../_shared/hooks/useSavedResumes";
import { useGuestResumes } from "../_shared/hooks/useGuestResumes";
import { getTemplate } from "@/resume_templates/hooks/templateRegistry";
import { getUserProfile } from "@/lib/auth";
import LoadingPage from "@/app/loading";
import AutoBreadcrumb from "@/components/layout/autoBreadcrumb";
import ResumeCard from "../_shared/components/resumeCard";

function isLoggedIn() {
  if (typeof window === "undefined") return false;
  return !!localStorage.getItem("resumeai-accessToken");
}

// =============================================================================
// Main
// =============================================================================
export default function HistoryPage() {
  const router = useRouter();
  const [loggedIn, setLoggedIn] = useState(false);
  const [mounted, setMounted] = useState(false);

  const dbStorage = useSavedResumes();
  const guestStorage = useGuestResumes();

  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState("parsed"); // "" | "single" | "bulk"
  const [deleting, setDeleting] = useState(null);
  const [page, setPage] = useState(1);

  // Determine logged-in status on mount only (avoid hydration mismatch)
  useEffect(() => {
    setLoggedIn(isLoggedIn());
    setMounted(true);
  }, []);

  // Load on mount and when filters change
  useEffect(() => {
    if (loggedIn && mounted) {
      setSourceFilter("parsed");
      dbStorage.list({
        page,
        source: sourceFilter || undefined,
        search: search || undefined,
      });
    }
  }, [loggedIn, mounted, page, sourceFilter, search]);

  const resumes = loggedIn ? dbStorage.resumes : guestStorage.resumes;
  const loading_db = loggedIn ? dbStorage.loading : false;
  const pagination = loggedIn ? dbStorage.pagination : null;

  // Filter guest resumes locally
  const filteredResumes = loggedIn
    ? resumes
    : resumes.filter((r) => {
        const matchSource = !sourceFilter || r.source === sourceFilter;
        const matchSearch =
          !search || r.name.toLowerCase().includes(search.toLowerCase());
        return matchSource && matchSearch;
      });

  const handleOpen = (resume) => {
    router.push(
      `/tools/resume-parser/single?id=${resume.id}&template=${resume.templateId}`,
    );
  };

  const handleDelete = async (id) => {
    setDeleting(id);
    if (loggedIn) {
      await dbStorage.remove(id);
    } else {
      guestStorage.remove(id);
    }
    setDeleting(null);
  };

  // if (loading || !user) {
  //   return <LoadingPage />;
  // }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
      <div className="p-4 sm:p-6 lg:p-8 pb-14">
        <div className="max-w-7xl mx-auto">
          {/* Top bar */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            {/* <BackButton returnTo="" onClick={() => router.back()} /> */}
            <AutoBreadcrumb />
            <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <FileText className="w-5 h-5 text-purple-600" />
              Resume History
            </h1>
          </div>

          {/* Guest banner */}
          {!loggedIn && (
            <Motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mb-6 flex items-center gap-3"
            >
              <User className="w-5 h-5 text-amber-600 shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-amber-800">
                  You're browsing as a guest
                </p>
                <p className="text-xs text-amber-700 mt-0.5">
                  These resumes are stored locally and will be lost if you clear
                  your browser.{" "}
                  <button
                    onClick={() => router.push("/login")}
                    className="underline font-semibold"
                  >
                    Sign in
                  </button>{" "}
                  to save them permanently.
                </p>
              </div>
              <Database className="w-5 h-5 text-amber-400 shrink-0" />
            </Motion.div>
          )}

          {/* Search + filters */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by name…"
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-100 outline-none text-sm transition-all text-gray-900"
              />
            </div>
            <div className="flex gap-2">
              {["", "single", "bulk"].map((f) => (
                <button
                  key={f}
                  onClick={() => {
                    setSourceFilter(f);
                    setPage(1);
                  }}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all capitalize ${
                    sourceFilter === f
                      ? "border-purple-500 bg-purple-50 text-purple-700"
                      : "border-gray-200 text-gray-600 hover:border-purple-300"
                  }`}
                >
                  {f === "" ? "All" : f}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          {loading_db ? (
            <div className="flex items-center justify-center py-20 text-gray-400">
              <Loader2 className="w-6 h-6 animate-spin mr-2" /> Loading your
              resumes…
            </div>
          ) : dbStorage.error ? (
            <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
              <AlertCircle className="w-4 h-4 shrink-0" /> {dbStorage.error}
            </div>
          ) : filteredResumes.length === 0 ? (
            <Motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20 px-6"
            >
              <BookmarkX className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-600 mb-2">
                {search || sourceFilter
                  ? "No resumes match your filters"
                  : "No saved resumes yet"}
              </h3>
              <p className="text-sm text-gray-400 mb-6">
                {search || sourceFilter
                  ? "Try adjusting your search or filter."
                  : "Parse a resume and click Save to see it here."}
              </p>
              <button
                onClick={() => router.push("/tools/resume-parser/single")}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 transition-all"
              >
                <FileText className="w-4 h-4" /> Parse a Resume
              </button>
            </Motion.div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <AnimatePresence>
                  {filteredResumes.map((resume) => (
                    <ResumeCard
                      key={resume.id}
                      resume={resume}
                      onOpen={handleOpen}
                      onDelete={handleDelete}
                      deleting={deleting}
                    />
                  ))}
                </AnimatePresence>
              </div>

              {/* Pagination — logged-in only */}
              {loggedIn && pagination && pagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 mt-8">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition-all"
                  >
                    Previous
                  </button>
                  <span className="text-sm text-gray-500">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <button
                    onClick={() => setPage((p) => p + 1)}
                    disabled={!pagination.hasMore}
                    className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition-all"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
