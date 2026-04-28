"use client";

// =============================================================================
// useSaveResume.js — Unified save hook for both parsers
//
// Routes to the right storage based on auth state:
//   - Logged in  → useSavedResumes (Express DB)
//   - Guest      → useGuestResumes (localStorage)
//
// Components call this hook and never care which storage is active.
//
// Also handles:
//   - Auth gate: shows AuthGateModal when guest tries to save
//   - Guest migration: on login, migrates localStorage resumes to DB
//   - Save state: loading, error, success per-resume
//
// Usage:
//   const { saveResume, saving, savedId, error, AuthGate } = useSaveResume();
//   <button onClick={() => saveResume({ resumeData, templateId, source })}>Save</button>
//   <AuthGate />  ← render this somewhere in the tree
// =============================================================================

import { useState, useCallback } from "react";
import { useSavedResumes } from "./useSavedResumes";
import { useGuestResumes } from "./useGuestResumes";
import AuthGateModal from "@/components/AuthGateModal";

// Auth state — reads from localStorage (same source as apiFetch)
function isLoggedIn() {
  if (typeof window === "undefined") return false;
  return !!localStorage.getItem("resumeai-accessToken");
}

export function useSaveResume() {
  const dbStorage = useSavedResumes();
  const guestStorage = useGuestResumes();

  const [saving, setSaving] = useState(false);
  const [savedId, setSavedId] = useState(null); // id of last saved resume
  const [error, setError] = useState(null);
  const [showAuthGate, setShowAuthGate] = useState(false);
  // Pending save — held while auth gate is shown, executed after login
  const [pendingSave, setPendingSave] = useState(null);

  // ---------------------------------------------------------------------------
  // saveResume — main entry point
  // ---------------------------------------------------------------------------
  const saveResume = useCallback(
    async ({ resumeData, templateId, source = "single" }) => {
      setError(null);
      setSavedId(null);

      if (isLoggedIn()) {
        // Authenticated path — save to DB
        setSaving(true);
        try {
          const result = await dbStorage.save({
            resumeData,
            templateId,
            source,
          });
          if (result) {
            setSavedId(result.id);
            return { ok: true, id: result.id };
          }
          throw new Error(dbStorage.error || "Save failed");
        } catch (err) {
          setError(err.message);
          return { ok: false, error: err.message };
        } finally {
          setSaving(false);
        }
      } else {
        // Guest path — show auth gate, hold the save
        setPendingSave({ resumeData, templateId, source });
        setShowAuthGate(true);
        return { ok: false, gateShown: true };
      }
    },
    [dbStorage],
  );

  // ---------------------------------------------------------------------------
  // updateResume — update an existing saved resume
  // ---------------------------------------------------------------------------
  const updateResume = useCallback(
    async (id, { resumeData, templateId }) => {
      setError(null);
      if (isLoggedIn()) {
        const result = await dbStorage.update(id, { resumeData, templateId });
        return result ? { ok: true } : { ok: false, error: dbStorage.error };
      } else {
        return guestStorage.update(id, { resumeData, templateId });
      }
    },
    [dbStorage, guestStorage],
  );

  // ---------------------------------------------------------------------------
  // onLoginSuccess — called by AuthGateModal after successful login
  // 1. Migrate existing guest resumes to DB
  // 2. Execute the pending save that triggered the gate
  // ---------------------------------------------------------------------------
  const onLoginSuccess = useCallback(async () => {
    setShowAuthGate(false);

    // Migrate any guest resumes to DB
    const guestResumes = guestStorage.getAll();
    if (guestResumes.length > 0) {
      const migrated = await dbStorage.migrateFromGuest(
        guestResumes.map((r) => ({
          resumeData: r.data,
          templateId: r.templateId,
          source: r.source,
        })),
      );
      if (migrated.migrated > 0) {
        guestStorage.clear(); // clean up localStorage after migration
      }
    }

    // Execute the pending save
    if (pendingSave) {
      setSaving(true);
      try {
        const result = await dbStorage.save(pendingSave);
        if (result) setSavedId(result.id);
      } catch (err) {
        setError(err.message);
      } finally {
        setSaving(false);
        setPendingSave(null);
      }
    }
  }, [guestStorage, dbStorage, pendingSave]);

  // ---------------------------------------------------------------------------
  // AuthGate — pre-wired modal component, just render <AuthGate /> in tree
  // ---------------------------------------------------------------------------
  const AuthGate = useCallback(
    () =>
      showAuthGate ? (
        <AuthGateModal
          onSuccess={onLoginSuccess}
          onClose={() => {
            setShowAuthGate(false);
            setPendingSave(null);
          }}
        />
      ) : null,
    [showAuthGate, onLoginSuccess],
  );

  return {
    saveResume,
    updateResume,
    saving,
    savedId,
    error,
    AuthGate,
    // Expose storage for history page
    dbStorage,
    guestStorage,
    isAuthenticated: isLoggedIn(),
  };
}
