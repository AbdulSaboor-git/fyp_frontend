"use client";

// =============================================================================
// useGuestResumes.js — localStorage-based resume storage for guest users
//
// Storage key: "resumeai:guest:resumes"
// Shape: GuestResume[] (same metadata as DB, plus full data inline)
//
// Used internally by useSaveResume — components don't call this directly.
//
// Guest resume shape:
//   {
//     id: string (local UUID),
//     name: string,
//     templateId: string,
//     source: "single" | "bulk",
//     data: ResumeData,
//     createdAt: ISO string,
//     updatedAt: ISO string,
//   }
// =============================================================================

import { useState, useCallback, useEffect } from "react";

const STORAGE_KEY = "resumeai:guest:resumes";
const MAX_GUEST_RESUMES = 5; // reasonable localStorage limit

function readStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeStorage(resumes) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(resumes));
  } catch (err) {
    console.error("localStorage write failed:", err);
  }
}

export function useGuestResumes() {
  const [resumes, setResumesState] = useState([]);

  // Load from localStorage on mount
  useEffect(() => {
    setResumesState(readStorage());
  }, []);

  const setResumes = useCallback((updater) => {
    setResumesState((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      writeStorage(next);
      return next;
    });
  }, []);

  // ---------------------------------------------------------------------------
  // save — store a resume in localStorage
  // ---------------------------------------------------------------------------
  const save = useCallback(
    ({ resumeData, templateId, source = "single" }) => {
      const current = readStorage();
      if (current.length >= MAX_GUEST_RESUMES) {
        return { ok: false, error: `Guest storage limit (${MAX_GUEST_RESUMES}) reached. Sign in to save more.` };
      }

      const now = new Date().toISOString();
      const newResume = {
        id: crypto.randomUUID(),
        name: resumeData?.contact?.name?.trim() || "Untitled Resume",
        templateId,
        source,
        data: resumeData,
        createdAt: now,
        updatedAt: now,
      };

      setResumes((prev) => [newResume, ...prev]);
      return { ok: true, resume: newResume };
    },
    [setResumes]
  );

  // ---------------------------------------------------------------------------
  // update — update a guest resume after editing
  // ---------------------------------------------------------------------------
  const update = useCallback(
    (id, { resumeData, templateId }) => {
      setResumes((prev) =>
        prev.map((r) => {
          if (r.id !== id) return r;
          return {
            ...r,
            ...(resumeData && {
              data: resumeData,
              name: resumeData?.contact?.name?.trim() || r.name,
            }),
            ...(templateId && { templateId }),
            updatedAt: new Date().toISOString(),
          };
        })
      );
      return { ok: true };
    },
    [setResumes]
  );

  // ---------------------------------------------------------------------------
  // remove — delete a guest resume
  // ---------------------------------------------------------------------------
  const remove = useCallback(
    (id) => {
      setResumes((prev) => prev.filter((r) => r.id !== id));
      return { ok: true };
    },
    [setResumes]
  );

  // ---------------------------------------------------------------------------
  // getOne — get a single guest resume by id (with full data)
  // ---------------------------------------------------------------------------
  const getOne = useCallback((id) => {
    return readStorage().find((r) => r.id === id) ?? null;
  }, []);

  // ---------------------------------------------------------------------------
  // clear — remove all guest resumes (called after successful DB migration)
  // ---------------------------------------------------------------------------
  const clear = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setResumesState([]);
  }, []);

  // ---------------------------------------------------------------------------
  // getAll — get all guest resumes with full data (for migration)
  // ---------------------------------------------------------------------------
  const getAll = useCallback(() => readStorage(), []);

  return {
    resumes, // metadata list (includes data for guests since it's all local)
    save,
    update,
    remove,
    getOne,
    getAll,
    clear,
  };
}
