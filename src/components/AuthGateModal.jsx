"use client";

// =============================================================================
// AuthGateModal.jsx — Auth gate shown when guest tries to save a resume
//
// Props:
//   onSuccess()  — called after successful login (triggers migration + save)
//   onClose()    — called on dismiss (pending save is cancelled)
//
// The modal embeds login and signup tabs using your existing auth API.
// On success it calls onSuccess() which triggers migration + pending save.
// =============================================================================

import { useState, useRef, useCallback, useEffect } from "react";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { X, Save, Loader2, AlertCircle, CheckCircle } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { GoogleSignInButton, Divider } from "@/components/ui/components";

const TAB = { LOGIN: "login", SIGNUP: "signup" };

export default function AuthGateModal({ onSuccess, onClose }) {
  useBodyScrollLock(true, onClose);
  const [tab, setTab] = useState(TAB.LOGIN);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [googleReady, setGoogleReady] = useState(false);
  const googleButtonRef = useRef(null);

  // Login form state
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  // Signup form state
  const [signupForm, setSignupForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  // Check if Google script is ready
  useEffect(() => {
    let interval;

    function checkGoogle() {
      if (window.google?.accounts?.id) {
        setGoogleReady(true);
        clearInterval(interval);
      }
    }

    checkGoogle();
    interval = setInterval(checkGoogle, 100);

    return () => clearInterval(interval);
  }, []);

  // Google Login Handler
  const handleGoogleResponse = useCallback(
    async (response) => {
      try {
        setLoading(true);
        setError("");

        const res = await apiFetch("/auth/google-login", {
          method: "POST",
          body: JSON.stringify({
            credential: (response?.credential || "").trim(),
          }),
        });

        const data = await res.json();

        if (!res.ok) {
          setError(data.message || "Google login failed");
          return;
        }

        if (!data.accessToken || !data.refreshToken) {
          setError("Invalid server response");
          return;
        }

        // Store tokens
        localStorage.setItem("resumeai-accessToken", data.accessToken);
        localStorage.setItem("resumeai-refreshToken", data.refreshToken);

        setSuccess("Logged in with Google! Saving your resume…");
        setTimeout(() => onSuccess(), 800);
      } catch (err) {
        setError("Google login failed");
      } finally {
        setLoading(false);
      }
    },
    [onSuccess],
  );

  // Initialize Google button
  useEffect(() => {
    if (!googleReady || !googleButtonRef.current) return;

    try {
      // Clear previous children
      googleButtonRef.current.innerHTML = "";

      google.accounts.id.initialize({
        client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
        callback: handleGoogleResponse,
      });

      google.accounts.id.renderButton(googleButtonRef.current, {
        theme: "outline",
        size: "large",
        text: "continue_with",
        logo_alignment: "center",
        shape: "pill",
      });
    } catch (err) {
      console.error("Google init failed:", err);
    }
  }, [googleReady, handleGoogleResponse, tab]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify(loginForm),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message || "Login failed");

      // Store tokens — same pattern as your existing auth flow
      localStorage.setItem("resumeai-accessToken", data.accessToken);
      localStorage.setItem("resumeai-refreshToken", data.refreshToken);

      setSuccess("Logged in! Saving your resume…");
      setTimeout(() => onSuccess(), 800);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await apiFetch("/auth/signup", {
        method: "POST",
        body: JSON.stringify(signupForm),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message || "Signup failed");

      setSuccess("Account created! Please verify your email, then log in.");
      setTimeout(() => setTab(TAB.LOGIN), 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <Motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ type: "spring", stiffness: 300, damping: 28 }}
        className="relative z-10 w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
      >
        {/* Header */}
        <div className="bg-gray-900 px-6 py-5 text-white shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
                <Save className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-bold text-base leading-tight">
                  Save your resume
                </h2>
                <p className="text-gray-300 text-xs">
                  Sign in to save and access it anytime
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-white/20 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100 shrink-0">
          {[TAB.LOGIN, TAB.SIGNUP].map((t) => (
            <button
              key={t}
              onClick={() => {
                setTab(t);
                setError("");
                setSuccess("");
              }}
              className={`flex-1 py-3 text-sm font-semibold transition-all capitalize ${
                tab === t
                  ? "text-purple-700 border-b-2 border-purple-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          {/* Status messages */}
          <AnimatePresence mode="wait">
            {error && (
              <Motion.div
                key="error"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3 mb-4"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </Motion.div>
            )}
            {success && (
              <Motion.div
                key="success"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 text-sm text-emerald-600 bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-3 mb-4"
              >
                <CheckCircle className="w-4 h-4 shrink-0" />
                {success}
              </Motion.div>
            )}
          </AnimatePresence>

          {/* Login form */}
          {tab === TAB.LOGIN && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={loginForm.email}
                  onChange={(e) =>
                    setLoginForm((p) => ({ ...p, email: e.target.value }))
                  }
                  placeholder="you@example.com"
                  className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 bg-white text-gray-900 placeholder:text-gray-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-100 outline-none transition-all text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={loginForm.password}
                  onChange={(e) =>
                    setLoginForm((p) => ({ ...p, password: e.target.value }))
                  }
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 bg-white text-gray-900 placeholder:text-gray-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-100 outline-none transition-all text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Logging in…
                  </>
                ) : (
                  "Log In & Save"
                )}
              </button>
              <p className="text-center text-xs text-gray-500">
                Don't have an account?{" "}
                <button
                  type="button"
                  onClick={() => setTab(TAB.SIGNUP)}
                  className="text-purple-600 font-semibold hover:underline"
                >
                  Sign up
                </button>
              </p>

              <Divider text="or continue with" />

              <GoogleSignInButton
                buttonRef={googleButtonRef}
                isReady={googleReady}
              />
            </form>
          )}

          {/* Signup form */}
          {tab === TAB.SIGNUP && (
            <form onSubmit={handleSignup} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={signupForm.name}
                  onChange={(e) =>
                    setSignupForm((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="Jane Doe"
                  className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 bg-white text-gray-900 placeholder:text-gray-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-100 outline-none transition-all text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={signupForm.email}
                  onChange={(e) =>
                    setSignupForm((p) => ({ ...p, email: e.target.value }))
                  }
                  placeholder="you@example.com"
                  className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 bg-white text-gray-900 placeholder:text-gray-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-100 outline-none transition-all text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={signupForm.password}
                  onChange={(e) =>
                    setSignupForm((p) => ({ ...p, password: e.target.value }))
                  }
                  placeholder="Min. 8 characters"
                  className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 bg-white text-gray-900 placeholder:text-gray-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-100 outline-none transition-all text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Creating
                    account…
                  </>
                ) : (
                  "Create Account"
                )}
              </button>
              <p className="text-center text-xs text-gray-500">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => setTab(TAB.LOGIN)}
                  className="text-purple-600 font-semibold hover:underline"
                >
                  Log in
                </button>
              </p>

              <Divider text="or continue with" />

              <GoogleSignInButton
                buttonRef={googleButtonRef}
                isReady={googleReady}
              />
            </form>
          )}

          {/* Guest continue note */}
          <p className="text-center text-xs text-gray-400 mt-4">
            You can still export PDF without saving.{" "}
            <button onClick={onClose} className="underline hover:text-gray-600">
              Continue as guest
            </button>
          </p>
        </div>
      </Motion.div>
    </Motion.div>
  );
}
