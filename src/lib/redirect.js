"use client";

const RETURN_URL_KEY = "resumeai-return-url";

const AUTH_PREFIXES = [
  "/login",
  "/register",
  "/verify-email",
  "/verified-email",
  "/account-created",
  "/forgot-password",
  "/reset-password",
  "/reset-password-successful",
];

export function isAuthPath(path = "") {
  const clean = String(path).split("?")[0].split("#")[0];
  return AUTH_PREFIXES.some((p) => clean === p || clean.startsWith(`${p}/`));
}

export function isSafeInternalPath(path) {
  if (!path || typeof path !== "string") return false;
  if (!path.startsWith("/") || path.startsWith("//")) return false;
  return !isAuthPath(path);
}

export function saveReturnUrl(path) {
  if (typeof window === "undefined") return;
  const candidate =
    path || `${window.location.pathname}${window.location.search || ""}`;
  if (!isSafeInternalPath(candidate)) return;
  try {
    sessionStorage.setItem(RETURN_URL_KEY, candidate);
  } catch {
    // ignore storage quota / private mode
  }
}

export function getReturnUrl(searchParams = null, fallback = "/") {
  const fromQuery = searchParams?.get?.("next");
  if (isSafeInternalPath(fromQuery)) return fromQuery;

  if (typeof window !== "undefined") {
    try {
      const fromSession = sessionStorage.getItem(RETURN_URL_KEY);
      if (isSafeInternalPath(fromSession)) return fromSession;
    } catch {
      // ignore
    }
  }
  return fallback;
}

export function clearReturnUrl() {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(RETURN_URL_KEY);
  } catch {
    // ignore
  }
}

export function buildAuthUrl(authPath = "/login", currentPath = null) {
  const target =
    currentPath ||
    (typeof window !== "undefined"
      ? `${window.location.pathname}${window.location.search || ""}`
      : "");
  if (isSafeInternalPath(target)) {
    saveReturnUrl(target);
    return `${authPath}?next=${encodeURIComponent(target)}`;
  }
  return authPath;
}
