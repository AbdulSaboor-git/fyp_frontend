// auth.js
import { jwtDecode } from "jwt-decode";
import { apiFetch } from "./api";

/**
 * Optimistic instant logout:
 * 1. Clears local tokens & updates UI immediately (<1ms).
 * 2. Revokes the session on the backend in the background with keepalive: true.
 */
export function logoutUser({ silent = false } = {}) {
  if (typeof window === "undefined") return;

  const accessToken = localStorage.getItem("resumeai-accessToken");
  const refreshToken = localStorage.getItem("resumeai-refreshToken");

  // Clear local auth state immediately so UI reacts with zero delay
  localStorage.removeItem("resumeai-accessToken");
  localStorage.removeItem("resumeai-refreshToken");
  localStorage.removeItem("resumeai-userProfile");

  window.dispatchEvent(
    new CustomEvent("resumeai:logged-out", { detail: { silent } }),
  );

  // Revoke session in backend behind the scenes (survives page navigation)
  if (accessToken && refreshToken) {
    const apiBase = process.env.NEXT_PUBLIC_BACKEND_URL;
    if (apiBase) {
      fetch(`${apiBase}/api/auth/logout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ refreshToken }),
        keepalive: true,
      }).catch(() => {
        // Best-effort background cleanup
      });
    }
  }
}

export function getCurrentUser() {
  try {
    const accessToken = localStorage.getItem("resumeai-accessToken");
    if (!accessToken) return null;
    const decoded = jwtDecode(accessToken);
    return decoded;
  } catch {
    console.error("Invalid access token");
    return null;
  }
}

export async function getUserProfile() {
  try {
    const accessToken = localStorage.getItem("resumeai-accessToken");
    if (accessToken) {
      const res = await apiFetch("/auth/me", {
        method: "GET",
      });
      if (res.ok) {
        const data = await res.json();
        return data.user;
      }
    }
  } catch (err) {
    console.error("Failed to fetch user profile:", err);
    return null;
  }
}

export async function getUserProfileFromLocalStorage() {
  try {
    const cached = localStorage.getItem("resumeai-userProfile");
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch {
        localStorage.removeItem("resumeai-userProfile");
      }
    }
  } catch (e) {
    console.error("Failed reading localStorage:", e);
  }

  try {
    const accessToken = localStorage.getItem("resumeai-accessToken");
    if (!accessToken) return null;

    const res = await apiFetch("/auth/me", {
      method: "GET",
    });
    if (res.ok) {
      const data = await res.json();
      const user = data?.user || null;
      if (user) {
        localStorage.setItem("resumeai-userProfile", JSON.stringify(user));
      }
      return user;
    }
  } catch (err) {
    console.error("Failed to fetch user profile:", err);
    return null;
  }
}
