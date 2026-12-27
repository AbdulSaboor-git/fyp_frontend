const API_BASE = process.env.NEXT_PUBLIC_BACKEND_URL;

let refreshPromise = null;

function clearSessionAndNotify(reason = "expired") {
  if (typeof window === "undefined") return;
  const hadToken = Boolean(
    localStorage.getItem("resumeai-accessToken") ||
      localStorage.getItem("resumeai-userProfile"),
  );
  localStorage.removeItem("resumeai-accessToken");
  localStorage.removeItem("resumeai-refreshToken");
  localStorage.removeItem("resumeai-userProfile");

  if (hadToken) {
    window.dispatchEvent(
      new CustomEvent("resumeai:session-invalid", { detail: { reason } }),
    );
  }
}

export async function apiFetch(path, options = {}) {
  let accessToken =
    typeof window !== "undefined"
      ? localStorage.getItem("resumeai-accessToken")
      : null;

  const buildHeaders = (token) => {
    const base = { ...(options.headers || {}) };

    const isFormData =
      typeof FormData !== "undefined" && options.body instanceof FormData;

    if (isFormData) {
      delete base["Content-Type"];
    } else {
      base["Content-Type"] = "application/json";
    }

    if (token) {
      base["Authorization"] = `Bearer ${token}`;
    }

    return base;
  };

  // First request with current access token
  let res = await fetch(`${API_BASE}/api${path}`, {
    ...options,
    headers: buildHeaders(accessToken),
  });

  // 🔹 If access token expired → try refreshing
  if (res.status === 419) {
    const refreshToken = localStorage.getItem("resumeai-refreshToken");
    if (!refreshToken) {
      clearSessionAndNotify("expired");
      return res;
    }

    // If no refresh in progress → create one
    if (!refreshPromise) {
      refreshPromise = fetch(`${API_BASE}/api/auth/refresh-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: refreshToken }),
      })
        .then(async (r) => {
          if (!r.ok) {
            const errReason = r.status === 418 ? "revoked" : "expired";
            const err = new Error("Refresh failed");
            err.reason = errReason;
            throw err;
          }
          const data = await r.json();

          // Save new tokens
          localStorage.setItem("resumeai-accessToken", data.accessToken);
          localStorage.setItem("resumeai-refreshToken", data.refreshToken);

          return data.accessToken;
        })
        .catch((err) => {
          clearSessionAndNotify(err?.reason || "expired");
          throw err;
        })
        .finally(() => {
          refreshPromise = null; // release lock
        });
    }

    try {
      // Wait for refresh to complete
      const newAccessToken = await refreshPromise;

      // Retry original request with new token
      res = await fetch(`${API_BASE}/api${path}`, {
        ...options,
        headers: buildHeaders(newAccessToken),
      });
    } catch {
      return res; // already cleared & notified gracefully
    }
  }

  // 🔹 If session revoked (418) or token invalid (420) → clear stale tokens & notify gracefully
  if (res.status === 418 || res.status === 420) {
    clearSessionAndNotify(res.status === 418 ? "revoked" : "invalid");
    return res;
  }

  // 🔹 Detect revoked/invalid session on optional-auth tool routes (e.g. parser, ATS, skill-gap)
  if (typeof window !== "undefined" && accessToken) {
    const sessionStatus = res.headers.get("X-Session-Status");
    if (sessionStatus === "revoked" || sessionStatus === "invalid") {
      clearSessionAndNotify(sessionStatus);
    }
  }

  // 🔹 Sync real server-side remaining uses into useToolGate / ToolUsageBadge
  if (typeof window !== "undefined") {
    const bucket = res.headers.get("X-RateLimit-Bucket");
    const limitHeader = res.headers.get("X-RateLimit-Limit");
    const remainingHeader = res.headers.get("X-RateLimit-Remaining");
    if (bucket && limitHeader !== null && remainingHeader !== null) {
      const limit = Number(limitHeader);
      const remaining = Number(remainingHeader);
      if (!Number.isNaN(limit) && !Number.isNaN(remaining)) {
        window.dispatchEvent(
          new CustomEvent("resumeai:usage-updated", {
            detail: { bucket, used: Math.max(0, limit - remaining), limit },
          }),
        );
      }
    }
  }

  // 🔹 If server-side guest limit reached (429) → notify useToolGate to show TrialGateModal
  if (res.status === 429 && typeof window !== "undefined") {
    try {
      const cloned = res.clone();
      const body = await cloned.json();
      if (body?.code === "GUEST_LIMIT_REACHED") {
        window.dispatchEvent(
          new CustomEvent("resumeai:guest-limit-reached", { detail: body }),
        );
      }
    } catch {
      // ignore non-JSON 429
    }
  }

  return res;
}

/**
 * Extracts a clean, user-friendly error message from any API Response.
 */
export async function extractErrorMessage(
  res,
  fallback = "Something went wrong. Please try again.",
) {
  if (!res) return fallback;
  try {
    const data = await res.clone().json();
    if (typeof data?.message === "string" && data.message.trim())
      return data.message;
    if (typeof data?.detail === "string" && data.detail.trim())
      return data.detail;
    if (typeof data?.error === "string" && data.error.trim()) return data.error;
  } catch {
    // non-JSON response
  }
  if (res.status === 413)
    return "File is too large. Please upload a file under 4 MB.";
  if (res.status === 415)
    return "Unsupported file type. Please upload a PDF or DOCX file.";
  if (res.status === 416 || res.status === 401)
    return "Please sign in to continue.";
  if (res.status === 418 || res.status === 420)
    return "Your session expired. Please sign in again.";
  if (res.status === 429)
    return "Too many requests. Please wait a moment and try again.";
  if (res.status === 502 || res.status === 503 || res.status === 504) {
    return "The service is temporarily busy. Please try again in a few seconds.";
  }
  return fallback;
}
