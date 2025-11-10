"use client";

import React, { useRef, useState, useEffect } from "react";
import { motion as Motion } from "framer-motion";
import { toast } from "react-toastify";
import {
  User,
  LogOut,
  Settings,
  UploadCloud,
  FileText,
  CheckCircle2,
  UserRoundPen,
  Download,
  Trash2,
} from "lucide-react";

import { apiFetch } from "@/lib/api";
import { useRouter } from "next/navigation";
import { getUserProfile, logoutUser } from "@/lib/auth";
import LoadingPage from "@/app/loading";

export default function HomePage() {
  const router = useRouter();
  const fileInputRef = useRef(null);

  // User & UI state
  const [user, setUser] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loading, setLoading] = useState(false); // used for logout UX

  // Upload state
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFileName, setSelectedFileName] = useState("");

  // Resumes
  const [resumes, setResumes] = useState([]);
  const [loadingResumes, setLoadingResumes] = useState(false);

  // Track deleting IDs so we can disable delete buttons individually
  const [deletingIds, setDeletingIds] = useState(new Set());

  // ********** Unified toast helpers **********
  const toastSuccess = (msg) => toast.success(msg || "Success");
  const toastError = (msg) => toast.error(msg || "Something went wrong");
  const toastLoading = (msg) => toast.info(msg || "Processing...");

  // ********** Utility: safe JSON parse of response **********
  async function safeJson(res) {
    try {
      return await res.json();
    } catch {
      return null;
    }
  }

  useEffect(() => {
    function handleClick(e) {
      if (!e.target.closest?.(".profile-dropdown") && dropdownOpen) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [dropdownOpen]);

  // ********** Load user profile **********
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await getUserProfile();
        if (!mounted) return;
        if (data?.user) setUser(data.user);
      } catch (err) {
        console.error("Failed to fetch user profile:", err);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // ********** Fetch resumes on mount (single source of truth) **********
  useEffect(() => {
    const ctrl = new AbortController();
    fetchResumes({ signal: ctrl.signal });
    return () => ctrl.abort();
  }, []);

  async function fetchResumes({ signal } = {}) {
    setLoadingResumes(true);
    try {
      const res = await apiFetch("/resume", { method: "GET", signal });
      const data = await safeJson(res);

      if (res.ok) {
        setResumes(Array.isArray(data.resumes) ? data.resumes : []);
      } else {
        // Show backend message if available, otherwise generic
        toastError(
          (data && (data.error || data.message)) || "Failed to load resumes"
        );
      }
    } catch (err) {
      if (err.name === "AbortError") {
        console.debug("fetchResumes aborted");
      } else {
        console.error("Fetch resumes failed:", err);
        toastError("Could not load resumes");
      }
    } finally {
      setLoadingResumes(false);
    }
  }

  // ********** File validation constants **********
  const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5MB
  const ALLOWED_MIME = new Set([
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ]);

  // ********** Upload handler (unified, prevents double clicks) **********
  async function handleUpload(e) {
    // On some browsers e can be null when called programmatically — guard
    e?.preventDefault();

    // If the input was cleared manually (e.g. user cancelled), exit
    const file = e?.target?.files?.[0];
    if (!file) return;

    // quick client-side validation
    if (!ALLOWED_MIME.has(file.type)) {
      toastError("Invalid file type — only PDF/DOC/DOCX allowed.");
      // clear input to allow re-upload of different file with same name
      e.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      toastError("File too large — maximum 5MB allowed.");
      e.target.value = "";
      return;
    }

    // prevent double uploads
    if (uploading) {
      toastError("An upload is already in progress.");
      return;
    }

    setSelectedFileName(file.name);
    setUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append("resume", file);

    const controller = new AbortController();
    const signal = controller.signal;

    // cleanup: allow cancel if component unmounts
    let unmounted = false;
    const onUnmount = () => {
      unmounted = true;
      controller.abort();
    };

    // ensure input cleared after attempt so same file can be reselected later
    const clearInput = () => {
      try {
        if (fileInputRef?.current) fileInputRef.current.value = "";
      } catch {}
    };

    try {
      // Show a neutral loading toast (we'll show success/fail after)
      // const loadingToastId = toast.info("Uploading...", { autoClose: false });

      // send request (apiFetch should forward the signal to fetch)
      const res = await apiFetch("/resume/upload", {
        method: "POST",
        body: formData,
        signal,
      });

      const data = await safeJson(res);

      // unified error handling
      if (!res.ok) {
        throw new Error(
          (data && (data.error || data.message)) || "Upload failed"
        );
      }

      // success
      // toast.dismiss(loadingToastId);

      // smooth progress animation (fakes but looks good)
      await new Promise((resolve) => {
        let progress = 0;
        const id = setInterval(() => {
          progress += 12;
          setUploadProgress(Math.min(progress, 100));
          if (progress >= 100) {
            clearInterval(id);
            setTimeout(() => {
              setUploadProgress(0);
              setSelectedFileName("");
              resolve();
              toastSuccess(data?.message || "Uploaded successfully");
            }, 350);
          }
        }, 60);
      });

      // refresh list from backend (single source of truth)
      await fetchResumes();
    } catch (err) {
      if (err.name === "AbortError") {
        toastError("Upload cancelled");
      } else {
        console.error("Upload failed:", err);
        toastError(err.message || "Upload failed");
      }
    } finally {
      clearInput();
      setUploading(false);
      // clear possibility of leaving dangling event (not strictly needed here but nice)
      onUnmount();
    }
  }

  // ********** Optimistic delete: remove locally first, rollback on failure **********
  async function handleDelete(id) {
    if (deletingIds.has(id)) return; // already deleting
    setDeletingIds((s) => new Set(s).add(id));

    // optimistic UI change
    const old = resumes;
    setResumes((prev) => prev.filter((r) => r.id !== id));
    // toastLoading("Deleting...");

    try {
      const res = await apiFetch(`/resume/${id}`, { method: "DELETE" });
      const data = await safeJson(res);
      if (!res.ok)
        throw new Error(
          (data && (data.error || data.message)) || "Delete failed"
        );
      toastSuccess(data?.message || "Deleted");
      // nothing else — we already removed it
    } catch (err) {
      console.error("Delete failed:", err);
      // rollback UI
      setResumes(old);
      toastError(err.message || "Delete failed");
    } finally {
      setDeletingIds((s) => {
        const copy = new Set(s);
        copy.delete(id);
        return copy;
      });
    }
  }

  // ********** Download handler with small safety checks **********
  async function handleDownload(id) {
    // optionally disable the download button while this runs (we do not track here separately)
    try {
      const res = await apiFetch(`/resume/download/${id}`, { method: "GET" });
      if (!res.ok) {
        const body = await safeJson(res);
        throw new Error(
          (body && (body.error || body.message)) || "Download failed"
        );
      }

      const blob = await res.blob();
      // try to parse filename safely
      const disposition = res.headers.get("Content-Disposition") || "";
      let filename = "resume.pdf";
      if (disposition.includes("filename=")) {
        filename = disposition
          .split("filename=")[1]
          .replace(/["']/g, "")
          .trim();
        filename = filename.replace(/[^\w.\- ]/g, "_"); // sanitize
      }

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toastSuccess("Download started");
    } catch (err) {
      console.error("Download failed:", err);
      toastError(err.message || "Failed to download");
    }
  }

  // open file input
  const openFilePicker = () => fileInputRef.current?.click();

  // navigation helpers
  const goToProfile = () => {
    setDropdownOpen(false);
    router.push("/profile");
  };
  const goToUpdateProfile = () => {
    setDropdownOpen(false);
    router.push("/update-profile");
  };
  const changePassword = () => {
    setDropdownOpen(false);
    router.push("/change-password");
  };

  // logout (uses your helper)
  const handleLogout = async () => {
    setLoading(true);
    try {
      logoutUser();
      // If logoutUser is synchronous (clearing tokens), we're done — otherwise ensure it handles redirect
    } catch (err) {
      console.error("Logout failed:", err);
      toastError("Logout failed");
    } finally {
      setLoading(false);
    }
  };

  if (!user) return <LoadingPage />;

  // ---------- Render ----------
  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 via-white to-gray-50">
      {/* NAVBAR */}
      <nav className="flex items-center justify-between px-6 py-4 bg-white shadow-sm">
        <div
          className="flex items-center gap-3 cursor-pointer"
          onClick={() => router.push("/")}
        >
          <div className="w-10 h-10 rounded-md bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center shadow-md">
            <FileText className="text-white w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900">Resume AI</h1>
            <p className="text-xs text-gray-500 -mt-1">Resume AI & Job Match</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push("/features")}
            className="text-sm font-medium px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100"
          >
            Features
          </button>

          <button
            onClick={() => router.push("/pricing")}
            className="text-sm font-medium px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100"
          >
            Pricing
          </button>

          {/* Upload Button (Navbar) */}
          <button
            onClick={openFilePicker}
            disabled={uploading}
            className={`hidden md:inline-flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg font-semibold shadow hover:bg-purple-700 ${
              uploading ? "opacity-70 cursor-not-allowed" : ""
            }`}
            title={uploading ? "Upload in progress" : "Upload Resume"}
          >
            <UploadCloud className="w-4 h-4" />
            Upload Resume
          </button>

          {/* PROFILE DROPDOWN */}
          <div className="relative profile-dropdown">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setDropdownOpen(!dropdownOpen);
              }}
              className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100"
            >
              <div className="w-9 h-9 overflow-hidden rounded-full bg-black/90 flex items-center justify-center text-white font-semibold">
                <img src={user.avatarUrl} alt="profile picture" />
              </div>
              <div className="hidden sm:flex flex-col text-left">
                <span className="text-sm font-medium">{user.name}</span>
                <span className="text-xs text-gray-500">{user.email}</span>
              </div>
            </button>

            {dropdownOpen && (
              <Motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute right-0 mt-2 w-56 bg-white border rounded-xl shadow-lg py-2 z-50"
              >
                <button
                  onClick={goToProfile}
                  className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center gap-3"
                >
                  <User className="w-4 h-4" /> Profile
                </button>

                <button
                  onClick={goToUpdateProfile}
                  className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center gap-3"
                >
                  <UserRoundPen className="w-4 h-4" /> Update Profile
                </button>

                <button
                  onClick={changePassword}
                  className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center gap-3"
                >
                  <Settings className="w-4 h-4" /> Change Password
                </button>

                <div className="border-t my-1" />

                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center gap-3 text-red-600"
                >
                  <LogOut className="w-4 h-4" />
                  {loading ? "Logging Out..." : "Logout"}
                </button>
              </Motion.div>
            )}
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <header className="px-6 py-16 lg:py-24">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <Motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <h2 className="text-4xl lg:text-5xl font-extrabold text-gray-900 leading-tight">
              Optimize your resume with AI — get matched to the best jobs,
              faster.
            </h2>

            <p className="text-gray-600 max-w-xl">
              Resume AI analyzes your resume, suggests improvements, and matches
              you with jobs.
            </p>

            <div className="flex flex-wrap gap-4 mt-6">
              {/* Hero CTA Upload Button */}
              <button
                onClick={openFilePicker}
                disabled={uploading}
                className={`inline-flex items-center gap-3 bg-black text-white px-5 py-3 rounded-lg font-semibold shadow hover:opacity-95 ${
                  uploading ? "opacity-70 cursor-not-allowed" : ""
                }`}
              >
                <UploadCloud className="w-5 h-5" /> Upload Resume
              </button>

              <button
                onClick={() => router.push("/upload-resume")}
                className="inline-flex items-center gap-3 border border-purple-600 text-purple-700 px-5 py-3 rounded-lg font-semibold hover:bg-purple-50"
              >
                <FileText className="w-5 h-5" /> Upload & Manage
              </button>
            </div>

            <div className="mt-6 text-sm text-gray-600">
              <strong>Pro Tip:</strong> Use PDF or DOCX for best parsing.
            </div>
          </Motion.div>

          {/* RIGHT SIDE - Recent Uploads */}
          <Motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
            className="bg-gradient-to-br from-purple-600 to-indigo-600 rounded-2xl p-8 text-white shadow-2xl"
          >
            <h3 className="text-lg font-semibold mb-4">Recent Uploads</h3>

            {loadingResumes ? (
              // simple skeleton placeholder
              <div className="space-y-3">
                <div className="h-12 bg-white/10 rounded animate-pulse" />
                <div className="h-12 bg-white/10 rounded animate-pulse" />
                <div className="h-12 bg-white/10 rounded animate-pulse" />
              </div>
            ) : resumes.length === 0 ? (
              <div className="flex items-center justify-center py-12 opacity-90">
                <div className="text-center">
                  <CheckCircle2 className="w-12 h-12 mx-auto text-white/90" />
                  <p className="mt-3 text-white/90">
                    No recent uploads yet — upload your resume.
                  </p>
                </div>
              </div>
            ) : (
              <ul className="space-y-3">
                {resumes.map((r) => {
                  const deleting = deletingIds.has(r.id);
                  return (
                    <li
                      key={r.id}
                      className="bg-white/10 rounded-xl p-4 flex items-center justify-between backdrop-blur-sm border border-white/20 shadow-sm"
                    >
                      <div className="flex flex-col truncate">
                        <span className="font-semibold text-white truncate">
                          {r.originalName}
                        </span>
                        <span className="text-xs text-white/80">
                          {new Date(r.uploadedAt).toLocaleString()}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleDownload(r.id)}
                          className="p-2 rounded-lg bg-white/20 hover:bg-white/30 transition flex items-center gap-1 text-white"
                          title="Download Resume"
                          disabled={deleting}
                          aria-disabled={deleting}
                        >
                          <Download className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleDelete(r.id)}
                          className={`p-2 rounded-lg transition text-white ${
                            deleting
                              ? "bg-red-400/60 cursor-not-allowed"
                              : "bg-red-500/80 hover:bg-red-600"
                          }`}
                          title="Delete Resume"
                          disabled={deleting}
                          aria-disabled={deleting}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            {/* Upload Progress */}
            {uploading && selectedFileName && (
              <div className="mt-6 bg-white/10 p-3 rounded">
                <div className="text-sm mb-1 truncate">{selectedFileName}</div>
                <div className="w-full bg-white/20 h-2 rounded">
                  <div
                    className="h-2 rounded bg-white"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
                <div className="text-xs mt-2 text-white/80">
                  {uploadProgress}%
                </div>
              </div>
            )}
          </Motion.div>
        </div>
      </header>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx"
        className="hidden"
        onChange={handleUpload}
      />

      <footer className="py-8 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} Resume AI — Resume Optimization & Job
        Matching
      </footer>
    </div>
  );
}
