"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { apiFetch } from "@/lib/api";
import { buildAuthUrl } from "@/lib/redirect";

const AuthContext = createContext(null);

// Throttle tab-focus verification to 60s so Neon & Vercel free tiers stay idle when unused
const FOCUS_VERIFY_COOLDOWN_MS = 60_000;

function isProtectedPath(pathname) {
  if (!pathname) return false;
  return (
    pathname.startsWith("/profile") ||
    pathname.startsWith("/home") ||
    pathname.endsWith("/saved") ||
    pathname.endsWith("/bookmarks")
  );
}

export function AuthProvider({ children }) {
  const [user, _setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const router = useRouter();
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  const lastVerifiedAtRef = useRef(0);
  const verifyingRef = useRef(false);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  const setUser = useCallback((newUser) => {
    _setUser(newUser);
    if (typeof window === "undefined") return;
    if (newUser) {
      localStorage.setItem("resumeai-userProfile", JSON.stringify(newUser));
    } else {
      localStorage.removeItem("resumeai-userProfile");
    }
  }, []);

  /**
   * Event-driven session verification (zero background polling).
   * Called on initial mount and when returning to a tab after 60s+.
   * All active tool/API calls also self-verify via X-Session-Status header in apiFetch.
   */
  const verifySession = useCallback(async ({ force = false } = {}) => {
    if (typeof window === "undefined") return false;
    const token = localStorage.getItem("resumeai-accessToken");
    if (!token) return false;

    const now = Date.now();
    if (!force && now - lastVerifiedAtRef.current < FOCUS_VERIFY_COOLDOWN_MS) {
      return true;
    }
    if (verifyingRef.current) return true;

    verifyingRef.current = true;
    lastVerifiedAtRef.current = now;
    try {
      const res = await apiFetch("/auth/me", { method: "GET" });
      if (res.ok) {
        const data = await res.json().catch(() => null);
        if (data?.user) {
          _setUser(data.user);
          localStorage.setItem("resumeai-userProfile", JSON.stringify(data.user));
        }
        return true;
      }
      return false;
    } catch {
      // Network hiccup — keep current UI state, don't log user out offline
      return true;
    } finally {
      verifyingRef.current = false;
    }
  }, []);

  // Initial hydration + live session check on mount & tab return (no idle polling)
  useEffect(() => {
    let mounted = true;

    const init = async () => {
      try {
        const token = localStorage.getItem("resumeai-accessToken");
        const cached = localStorage.getItem("resumeai-userProfile");

        if (!token) {
          if (cached) localStorage.removeItem("resumeai-userProfile");
          if (mounted) {
            _setUser(null);
            setLoading(false);
          }
          return;
        }

        // Instant UI render from cache if available
        if (cached) {
          try {
            const parsed = JSON.parse(cached);
            if (mounted && parsed) {
              _setUser(parsed);
              setLoading(false);
            }
          } catch {
            localStorage.removeItem("resumeai-userProfile");
          }
        }

        // Verify live once on page load so revoked sessions are caught immediately
        await verifySession({ force: true });
      } finally {
        if (mounted) setLoading(false);
      }
    };

    init();

    // Instant manual logout event from logoutUser()
    const onLoggedOut = (event) => {
      if (!mounted) return;
      _setUser(null);

      if (!event?.detail?.silent) {
        toast.success("Signed out successfully.", {
          toastId: "resumeai-logged-out",
          autoClose: 2500,
        });
      }

      const currentPath = pathnameRef.current;
      if (isProtectedPath(currentPath)) {
        router.replace("/");
      }
    };

    // Session revoked or expired event from apiFetch (418/420/419-failed/X-Session-Status)
    const onSessionInvalid = (event) => {
      if (!mounted) return;
      const reason = event?.detail?.reason || "expired";

      _setUser(null);

      const message =
        reason === "revoked"
          ? "You were signed out because this session was ended from another device. Please sign in again."
          : "Your session has expired. Please sign in again to continue.";

      toast.warn(message, {
        toastId: "resumeai-session-ended",
        autoClose: 5000,
      });

      const currentPath = pathnameRef.current;
      if (isProtectedPath(currentPath)) {
        router.replace(buildAuthUrl("/login", currentPath));
      }
    };

    window.addEventListener("resumeai:logged-out", onLoggedOut);
    window.addEventListener("resumeai:session-invalid", onSessionInvalid);

    // Only re-check when user actively returns to this tab (throttled to 60s)
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        verifySession();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      mounted = false;
      window.removeEventListener("resumeai:logged-out", onLoggedOut);
      window.removeEventListener("resumeai:session-invalid", onSessionInvalid);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [verifySession, router]);

  return (
    <AuthContext.Provider value={{ user, setUser, loading, verifySession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
