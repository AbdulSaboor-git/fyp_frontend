// auth.js
import { jwtDecode } from "jwt-decode";
import { apiFetch } from "./api";

export async function logoutUser() {
  try {
    const accessToken = localStorage.getItem("resumeai-accessToken");
    const refreshToken = localStorage.getItem("resumeai-refreshToken");

    if (accessToken && refreshToken) {
      await apiFetch("/auth/logout", {
        method: "POST",
        body: JSON.stringify({ refreshToken }),
        headers: { "Content-Type": "application/json" },
      });
    }
  } catch (err) {
    console.error("Logout API error:", err);
  } finally {
    localStorage.removeItem("resumeai-accessToken");
    localStorage.removeItem("resumeai-refreshToken");
    localStorage.removeItem("resumeai-userProfile");
    window.location.href = "/";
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
