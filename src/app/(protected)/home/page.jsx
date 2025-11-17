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
  Eye,
  Trash2,
} from "lucide-react";
import { apiFetch } from "@/lib/api"; // your helper
import { useRouter } from "next/navigation";

/**
 * Home.jsx - Next.js client component
 * - Fetches GET /resume  (authenticated)
 * - Uploads via apiFetch("/resume/upload", { method: "POST", body: formData })
 * - View/Download: GET /resume/download/:id  (expects backend endpoint to stream file)
 * - Delete: DELETE /resume/:id
 */

export default function HomePage() {
  const router = useRouter();
  const fileInputRef = useRef(null);

  // User & UI state
  const [user, setUser] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loading, setLoading] = useState(false); // for logout or delete
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFileName, setSelectedFileName] = useState("");
  const [resumes, setResumes] = useState([]); // real resumes from backend
  const [fetching, setFetching] = useState(true); // skeleton while fetching

  // keep track so toasts fire once
  const didFetchRef = useRef(false);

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

  // Open File Picker
  const openFilePicker = () => fileInputRef.current?.click();

  // Helper to refresh resumes list
  const loadResumes = async () => {
    setFetching(true);
    try {
      const token = localStorage.getItem("accessToken");
      const res = await apiFetch("/resume", {
        method: "GET",
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Failed to load resumes");

      setResumes(data.resumes || []);

      // Show success toast only once per mount
      if (!didFetchRef.current) {
        toast.success("✅ Resumes loaded successfully!", {
          position: "top-center",
          autoClose: 800,
        });
        didFetchRef.current = true;
      }
    } catch (err) {
      toast.error(err?.message || "❌ Failed to load resumes.", {
        position: "top-center",
      });
    } finally {
      setFetching(false);
    }
  };

  // Fetch resumes once on mount
  useEffect(() => {
    loadResumes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // File Upload using apiFetch()
  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!allowed.includes(file.type)) {
      toast.error("Only PDF, DOC, and DOCX files are allowed.");
      return;
    }

    setSelectedFileName(file.name);
    setUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append("resume", file);

    try {
      // apiFetch likely uses fetch under the hood
      const res = await apiFetch("/resume/upload", {
        method: "POST",
        body: formData,
        signal,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Upload failed.");

      toast.success(data.message || "Resume uploaded successfully!");

      // Prepend to list
      setResumes((prev) => [{ ...data.resume }, ...prev]);

      // fake progress animation
      let progress = 0;
      const interval = setInterval(() => {
        progress += 12;
        setUploadProgress(Math.min(progress, 100));
        if (progress >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setUploadProgress(0);
            setSelectedFileName("");
          }, 700);
        }
      }, 90);
    } catch (error) {
      toast.error(error?.message || "Upload failed.");
    } finally {
      clearInput();
      setUploading(false);
      // clear possibility of leaving dangling event (not strictly needed here but nice)
      onUnmount();
    }
  };

  // View resume: open download endpoint in new tab
  const handleView = async (resumeId) => {
    try {
      // Build URL (backend should stream file at this route)
      const url = `/api/resume/download/${resumeId}`;
      // If your backend is on a different origin, build full URL: `${BACKEND_URL}/resume/download/${resumeId}`
      // We call apiFetch to get a signed or proxied URL maybe; here attempt to open it directly
      const token = localStorage.getItem("accessToken");
      const res = await apiFetch(`/resume/download/${resumeId}`, {
        method: "GET",
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
      });

      // If backend returns a redirect URL or blob
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data?.message || "Failed to fetch resume");
      }

      // Try to get blob and open
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      window.open(blobUrl, "_blank");
      // release object URL after some time
      setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
    } catch (err) {
      toast.error(err?.message || "Unable to open resume.");
    }
  };

  // Download resume
  const handleDownload = async (resumeId, filename = "resume.pdf") => {
    try {
      const token = localStorage.getItem("accessToken");
      const res = await apiFetch(`/resume/download/${resumeId}`, {
        method: "GET",
        headers: { Authorization: token ? `Bearer ${token}` : "" },
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data?.message || "Download failed");
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success("Downloaded ✅");
    } catch (err) {
      toast.error(err?.message || "Download failed.");
    }
  };

  // Delete resume
  const handleDelete = async (resumeId) => {
    if (
      !confirm(
        "Are you sure you want to delete this resume? This cannot be undone."
      )
    )
      return;

    try {
      const token = localStorage.getItem("accessToken");
      const res = await apiFetch(`/resume/${resumeId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Delete failed");

      // Optimistic UI update
      setResumes((prev) => prev.filter((r) => r.id !== resumeId));
      toast.success("Resume deleted");
    } catch (err) {
      toast.error(err?.message || "Failed to delete resume");
    }
  };

  // Profile navigation helpers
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

  // Logout using apiFetch
  const handleLogout = async () => {
    setLoading(true);
    try {
      const refreshToken = localStorage.getItem("refreshToken");
      const res = await apiFetch("/auth/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Logout failed");

      toast.success(data.message, { position: "top-center" });
      setTimeout(() => router.push("/login"), 900);
    } catch (err) {
      toast.error(err?.message || "Logout failed.");
    } finally {
      setLoading(false);
    }
  };

  // small helper to format bytes
  const fmtBytes = (n) => {
    if (!n && n !== 0) return "-";
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / 1024 / 1024).toFixed(2)} MB`;
  };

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

      {/* HERO */}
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

          {/* RIGHT: Recent Uploads -> uses resumes from DB */}
          <Motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
            className="bg-gradient-to-br from-purple-600 to-indigo-600 rounded-2xl p-8 text-white shadow-2xl"
          >
            <h3 className="text-lg font-semibold mb-4">Recent Uploads</h3>

            {fetching ? (
              // Skeleton while fetching
              <div className="space-y-3">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="bg-white/6 rounded-lg p-4">
                    <div className="h-4 bg-white/10 rounded w-3/4 mb-2 animate-pulse" />
                    <div className="h-3 bg-white/6 rounded w-1/3 animate-pulse" />
                  </div>
                ))}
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
                {resumes.map((r) => (
                  <li
                    key={r.id}
                    className="bg-white/10 rounded-lg p-3 flex items-center justify-between"
                  >
                    <div className="flex items-start gap-3">
                      <div>
                        <div className="font-medium">
                          {r.originalName || r.originalname || "Resume"}
                        </div>
                        <div className="text-xs text-white/80 mt-1">
                          {r.uploadedAt
                            ? new Date(r.uploadedAt).toLocaleString()
                            : "—"}{" "}
                          • {fmtBytes(r.size)} • {r.mimeType || r.mimetype}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mt-3">
                      <button
                        onClick={() => handleView(r.id)}
                        className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-1.5 rounded-lg text-white text-xs font-medium"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() =>
                          handleDownload(r.id, r.originalName || "resume.pdf")
                        }
                        className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-1.5 rounded-lg text-white text-xs font-medium"
                      >
                        <Download className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleDelete(r.id)}
                        className="flex items-center gap-2 bg-white/10 hover:bg-red-600 px-4 py-1.5 rounded-lg text-white text-xs font-medium"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {/* upload progress preview */}
            {selectedFileName && (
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
