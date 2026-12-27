"use client";

// =============================================================================
// useToolGate.js — Per-tool usage & login gate (synced with Neon DB)
//
// - Login-required tools (expensive AI workflows): require sign-in (0 guest uses).
// - Lightweight guest tools: 5 lifetime uses per tool, synced from GET /api/usage/status.
// - Logged-in users bypass all gates (unlimited).
// =============================================================================

import { useState, useCallback, useEffect } from "react";
import { useAuth } from "@/context/AuthProvider";
import { apiFetch } from "@/lib/api";

const GUEST_LIMIT = 5;
const STORAGE_KEY = "resumeai-tool-uses";

export const LOGIN_REQUIRED_TOOLS = new Set([
  "optimize-resume",
  "bulk-parser",
  "cover-letter",
  "interview-prep",
  "section-rewrite",
]);

export const TOOL_LABELS = {
  "optimize-resume": "Resume Optimizer",
  "bulk-parser": "Bulk Resume Parser",
  "cover-letter": "Cover Letter Generator",
  "interview-prep": "Interview Prep",
  "section-rewrite": "Section Rewriter",
  "resume-parser": "Resume Parser",
  "resume-builder": "Resume Builder",
  "resume-quality-and-ats-score": "ATS Score Checker",
  "skill-gap-analyzer": "Skill Gap Analyzer",
  "job-search-and-insights": "Job Search & Insights",
};

export function getToolIdFromPathname(pathname = "") {
  if (pathname.startsWith("/tools/resume-parser/bulk")) return "bulk-parser";
  if (pathname.startsWith("/tools/resume-parser")) return "resume-parser";
  if (pathname.startsWith("/tools/optimize-resume")) return "optimize-resume";
  if (pathname.startsWith("/tools/cover-letter")) return "cover-letter";
  if (pathname.startsWith("/tools/interview-prep")) return "interview-prep";
  if (pathname.startsWith("/tools/section-rewrite")) return "section-rewrite";
  if (pathname.startsWith("/tools/resume-quality-and-ats-score")) return "resume-quality-and-ats-score";
  if (pathname.startsWith("/tools/skill-gap-analyzer")) return "skill-gap-analyzer";
  if (pathname.startsWith("/tools/job-search-and-insights")) return "job-search-and-insights";
  if (pathname.startsWith("/tools/resume-builder")) return "resume-builder";
  return "";
}

let _statusPromise = null;
let _statusFetchedAt = 0;

function getUsesMap() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

function setUsesMap(map) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore private-browsing storage errors
  }
}

async function fetchServerUsage() {
  const now = Date.now();
  if (_statusPromise && now - _statusFetchedAt < 5000) {
    return _statusPromise;
  }
  _statusFetchedAt = now;
  _statusPromise = apiFetch("/usage/status", { method: "GET" })
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null);
  return _statusPromise;
}

export function useToolGate(toolId) {
  const { user, loading: authLoading } = useAuth();
  const [gateBlocked, setGateBlocked] = useState(false);
  const [useCount, setUseCount] = useState(0);

  const requiresLogin = LOGIN_REQUIRED_TOOLS.has(toolId);

  useEffect(() => {
    let active = true;

    if (!authLoading && !user && !requiresLogin && toolId) {
      const localMap = getUsesMap();
      setUseCount(localMap[toolId] || 0);

      fetchServerUsage().then((data) => {
        if (!active || !data?.isGuest || !data.usage) return;
        const serverUsed = Number(data.usage[toolId] || 0);
        const merged = { ...getUsesMap(), ...data.usage };
        setUsesMap(merged);
        setUseCount(serverUsed);
      });
    }

    const onUsageUpdated = (e) => {
      if (user || requiresLogin) return;
      const { bucket, used } = e.detail || {};
      if (bucket === toolId && typeof used === "number") {
        const map = getUsesMap();
        setUsesMap({ ...map, [toolId]: used });
        setUseCount(used);
      }
    };

    const onServerLimit = (e) => {
      if (user) return;
      const bucket = e.detail?.bucket;
      if (!bucket || bucket === toolId) {
        if (!requiresLogin && toolId) {
          const map = getUsesMap();
          setUsesMap({ ...map, [toolId]: GUEST_LIMIT });
          setUseCount(GUEST_LIMIT);
        }
        setGateBlocked(true);
      }
    };

    window.addEventListener("resumeai:usage-updated", onUsageUpdated);
    window.addEventListener("resumeai:guest-limit-reached", onServerLimit);
    return () => {
      active = false;
      window.removeEventListener("resumeai:usage-updated", onUsageUpdated);
      window.removeEventListener("resumeai:guest-limit-reached", onServerLimit);
    };
  }, [toolId, user, authLoading, requiresLogin]);

  // Read-only check (does NOT increment counter) — used before parsing
  const canUse = useCallback(() => {
    if (user) return true;
    if (requiresLogin) return false;
    const current = Math.max(useCount, getUsesMap()[toolId] || 0);
    return current < GUEST_LIMIT;
  }, [toolId, user, requiresLogin, useCount]);

  // Enforcing check (increments optimistic local count for guest tools)
  const checkGate = useCallback(() => {
    if (user) return true;
    if (requiresLogin) {
      setGateBlocked(true);
      return false;
    }

    const current = Math.max(useCount, getUsesMap()[toolId] || 0);
    if (current >= GUEST_LIMIT) {
      setGateBlocked(true);
      return false;
    }

    const next = current + 1;
    setUsesMap({ ...getUsesMap(), [toolId]: next });
    setUseCount(next);
    return true;
  }, [toolId, user, requiresLogin, useCount]);

  const openGate = useCallback(() => setGateBlocked(true), []);
  const closeGate = useCallback(() => setGateBlocked(false), []);

  const usesLeft = user
    ? Infinity
    : requiresLogin
      ? 0
      : Math.max(0, GUEST_LIMIT - useCount);

  return {
    gateBlocked,
    checkGate,
    canUse,
    openGate,
    closeGate,
    usesLeft,
    useCount,
    GUEST_LIMIT,
    requiresLogin,
  };
}
