import { logoutUser } from "./auth";

const API_BASE = process.env.NEXT_PUBLIC_BACKEND_URL;
// e.g. http://localhost:4000

export async function apiFetch(path, options = {}) {
  const accessToken = localStorage.getItem("accessToken");

  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
    Authorization: accessToken ? `Bearer ${accessToken}` : "",
  };

  // First attempt
  let res = await fetch(`${API_BASE}/api/auth${path}`, {
    ...options,
    headers,
  });

  // If session not found → force logout
  if (res.status === 418) {
    await logoutUser();
    return res;
  }

  // If access token expired → try refreshing
  if (res.status === 419) {
    const refreshToken = localStorage.getItem("refreshToken");

    if (refreshToken) {
      const refreshRes = await fetch(`${API_BASE}/api/auth/refresh-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: refreshToken }),
      });

      if (refreshRes.ok) {
        const data = await refreshRes.json();
        // Save new tokens

        localStorage.setItem("accessToken", data.accessToken);
        localStorage.setItem("refreshToken", data.refreshToken);

        // Retry original request with new token
        res = await fetch(`${API_BASE}/api/auth${path}`, {
          ...options,
          headers: {
            ...headers,
            Authorization: `Bearer ${data.accessToken}`,
          },
        });
      } else {
        // Refresh failed or session expired → force logout
        await logoutUser();
        return refreshRes;
      }
    } else {
      // No refresh token → logout
      await logoutUser();
      return res;
    }
  }

  return res;
}
