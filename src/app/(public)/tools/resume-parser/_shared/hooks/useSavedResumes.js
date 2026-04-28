"use client";

// =============================================================================
// useSavedResumes.js — CRUD hook for logged-in user's saved resumes
//
// Talks to /api/resume/saved/* on the Express backend.
// Used internally by useSaveResume — components don't call this directly.
// =============================================================================

import { useState, useCallback } from "react";
import { apiFetch } from "@/lib/api";

export function useSavedResumes() {
  const [resumes, setResumes] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ---------------------------------------------------------------------------
  // list — fetch paginated list (metadata only, no full data)
  // ---------------------------------------------------------------------------
  const list = useCallback(async ({ page = 1, source, search } = {}) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page });
      if (source) params.set("source", source);
      if (search) params.set("search", search);

      const res = await apiFetch(`/resume/saved?${params}`);
      const data = await res.json();

      if (!data.success) throw new Error(data.message || "Failed to load resumes");

      setResumes(data.resumes);
      setPagination(data.pagination);
      return data;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // ---------------------------------------------------------------------------
  // getOne — fetch a single resume with full data
  // ---------------------------------------------------------------------------
  const getOne = useCallback(async (id) => {
    try {
      const res = await apiFetch(`/resume/saved/${id}`);
      const data = await res.json();
      if (!data.success) throw new Error(data.message || "Failed to load resume");
      return data.resume;
    } catch (err) {
      setError(err.message);
      return null;
    }
  }, []);

  // ---------------------------------------------------------------------------
  // save — save a new parsed resume
  // Returns saved resume metadata or null on failure
  // ---------------------------------------------------------------------------
  const save = useCallback(async ({ resumeData, templateId, source = "single" }) => {
    try {
      const res = await apiFetch("/resume/saved", {
        method: "POST",
        body: JSON.stringify({ resumeData, templateId, source }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message || "Failed to save resume");

      // Prepend to local list
      setResumes((prev) => [data.resume, ...prev]);
      return data.resume;
    } catch (err) {
      setError(err.message);
      return null;
    }
  }, []);

  // ---------------------------------------------------------------------------
  // update — update resume data and/or template after editing
  // ---------------------------------------------------------------------------
  const update = useCallback(async (id, { resumeData, templateId }) => {
    try {
      const res = await apiFetch(`/resume/saved/${id}`, {
        method: "PUT",
        body: JSON.stringify({ resumeData, templateId }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message || "Failed to update resume");

      setResumes((prev) =>
        prev.map((r) => (r.id === id ? { ...r, ...data.resume } : r))
      );
      return data.resume;
    } catch (err) {
      setError(err.message);
      return null;
    }
  }, []);

  // ---------------------------------------------------------------------------
  // remove — delete a saved resume
  // ---------------------------------------------------------------------------
  const remove = useCallback(async (id) => {
    try {
      const res = await apiFetch(`/resume/saved/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!data.success) throw new Error(data.message || "Failed to delete resume");

      setResumes((prev) => prev.filter((r) => r.id !== id));
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }, []);

  // ---------------------------------------------------------------------------
  // migrateFromGuest — bulk migrate localStorage resumes to DB after login
  // Called once on login if guest had active resumes
  // ---------------------------------------------------------------------------
  const migrateFromGuest = useCallback(async (guestResumes) => {
    if (!guestResumes?.length) return { migrated: 0 };
    try {
      const res = await apiFetch("/resume/saved/bulk-migrate", {
        method: "POST",
        body: JSON.stringify({ resumes: guestResumes }),
      });
      const data = await res.json();
      return data;
    } catch (err) {
      console.error("Guest migration failed:", err);
      return { migrated: 0, error: err.message };
    }
  }, []);

  return {
    resumes,
    pagination,
    loading,
    error,
    list,
    getOne,
    save,
    update,
    remove,
    migrateFromGuest,
  };
}
