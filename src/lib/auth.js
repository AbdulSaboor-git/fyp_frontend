// auth.js
import { jwtDecode } from "jwt-decode";
import { apiFetch } from "./api";

export async function logoutUser() {
  try {
    const accessToken = localStorage.getItem("accessToken");
    const refreshToken = localStorage.getItem("refreshToken");

    if (accessToken) {
      await apiFetch("/auth/logout", {
        method: "POST",
        body: JSON.stringify({ refreshToken: refreshToken }),
      });
    }
  } catch (err) {
    console.error("Logout API error:", err);
  } finally {
    // Always clear localStorage, even if API fails
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");

    // Redirect to login
    window.location.href = "/login";
  }
}

export function getCurrentUser() {
  try {
    const accessToken = localStorage.getItem("accessToken");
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
    const accessToken = localStorage.getItem("accessToken");
    if (accessToken) {
      const res = await apiFetch("/auth/me", {
        method: "GET",
      });
      if (res.ok) {
        const data = await res.json();
        return data;
      }
    }
  } catch (err) {
    console.error("Failed to fetch user profile:", err);
    return null;
  }
}
