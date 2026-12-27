import { logoutUser } from "./auth";

const API_BASE = process.env.NEXT_PUBLIC_BACKEND_URL;

let refreshPromise = null;

export async function apiFetch(path, options = {}) {
  let accessToken = localStorage.getItem("resumeai-accessToken");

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
      await logoutUser();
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
          if (!r.ok) throw new Error("Refresh failed");
          const data = await r.json();

          // Save new tokens
          localStorage.setItem("resumeai-accessToken", data.accessToken);
          localStorage.setItem("resumeai-refreshToken", data.refreshToken);

          return data.accessToken;
        })
        .catch(async () => {
          await logoutUser();
          throw new Error("Session expired");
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
      return res; // already logged out in catch
    }
  }

  // 🔹 If session not found (418) → logout
  if (res.status === 418) {
    await logoutUser();
    return res;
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
