"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { toast } from "react-toastify";
import { motion as Motion } from "framer-motion";
import { IoEye, IoEyeOff } from "react-icons/io5";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [verifyEmail, setVerifyEmail] = useState(false);
  const [loading, setLoading] = useState(false);

  const [googleReady, setGoogleReady] = useState(false);
  const googleButtonRef = useRef(null);

  const router = useRouter();

  // Detect Google script load (Script is added in layout.js)
  useEffect(() => {
    if (window.google) {
      setGoogleReady(true);
      return;
    }

    function handleLoaded() {
      setGoogleReady(true);
    }

    window.addEventListener("google-gsi-loaded", handleLoaded);
    return () => window.removeEventListener("google-loaded", handleLoaded);
  }, []);

  useEffect(() => {
    let interval;

    function checkGoogle() {
      if (window.google?.accounts?.id) {
        setGoogleReady(true);
        clearInterval(interval);
      }
    }

    checkGoogle(); // immediate check

    interval = setInterval(checkGoogle, 100);

    return () => clearInterval(interval);
  }, []);

  // Google Login Handler
  const handleGoogleResponse = useCallback(async (response) => {
    try {
      setLoading(true);
      toast.info("Signing in with Google...");

      const res = await apiFetch("/auth/google-login", {
        method: "POST",
        body: JSON.stringify({
          credential: (response?.credential || "").trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Google login failed");
        return;
      }

      if (!data.accessToken || !data.refreshToken) {
        toast.error("Invalid server response");
        return;
      }

      localStorage.setItem("resumeai-accessToken", data.accessToken);
      localStorage.setItem("resumeai-refreshToken", data.refreshToken);

      router.push("/");
    } catch (err) {
      toast.error("Google login failed");
    } finally {
      setLoading(false);
    }
  }, []);

  // Initialize Google button
  useEffect(() => {
    if (!googleReady || !googleButtonRef.current) return;

    if (googleButtonRef.current.childNodes.length > 0) return;

    try {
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
  }, [googleReady, handleGoogleResponse]);

  // Standard login
  async function handleSubmit(e) {
    e.preventDefault();

    const email = form.email.trim().toLowerCase();
    const password = form.password.trim();

    if (!email || !password) {
      toast.error("Please fill in all fields");
      return;
    }

    setLoading(true);

    try {
      const res = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.status === 403) {
        toast.error("Email not verified. Please verify first.");
        setVerifyEmail(true);
        return;
      }

      if (res.status === 401) {
        toast.error("Invalid email or password");
        return;
      }

      if (!res.ok) {
        toast.error(data.error || "Login failed");
        return;
      }

      if (!data.accessToken || !data.refreshToken) {
        toast.error("Invalid server response");
        return;
      }

      localStorage.setItem("resumeai-accessToken", data.accessToken);
      localStorage.setItem("resumeai-refreshToken", data.refreshToken);

      router.push("/");
    } catch {
      toast.error("Something went wrong!");
    } finally {
      setLoading(false);
    }
  }

  function goToVerify() {
    router.push(`/verify-email?email=${encodeURIComponent(form.email)}`);
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-fixed bg-contain sm:bg-cover sm:bg-center"
      style={{ backgroundImage: "url('/images/bg.jpg')" }}
    >
      <Motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-white/90 backdrop-blur-xl rounded-3xl w-full max-w-md p-8 sm:p-10 shadow shadow-purple-300"
      >
        <h2 className="text-3xl font-extrabold text-center text-gray-900 mb-2">
          Welcome Back 👋
        </h2>
        <p className="text-center text-gray-500 mb-8 text-sm sm:text-base">
          Sign in to continue
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Email */}
          <div>
            <label className="block text-gray-700 font-semibold mb-2 text-sm">
              Email Address
            </label>
            <input
              type="email"
              required
              id="email"
              placeholder="you@example.com"
              value={form.email}
              spellCheck="false"
              autoComplete="email"
              disabled={loading}
              onChange={(e) =>
                setForm({ ...form, email: e.target.value.trim() })
              }
              className="w-full px-4 py-3 text-sm rounded-xl border border-gray-300 focus:border-purple-600 focus:ring-2 focus:ring-purple-200 transition outline-none"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-gray-700 font-semibold mb-2 text-sm">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={form.password}
                disabled={loading}
                spellCheck="false"
                required
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full px-4 py-3 text-sm rounded-xl border border-gray-300 focus:border-purple-600 focus:ring-2 focus:ring-purple-200 transition outline-none pr-10"
              />

              {form.password && (
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? <IoEyeOff size={18} /> : <IoEye size={18} />}
                </button>
              )}
            </div>
          </div>

          {/* Sign In */}
          <Motion.button
            whileHover={{ scale: loading ? 1 : 1.02 }}
            whileTap={{ scale: loading ? 1 : 0.98 }}
            type="submit"
            disabled={loading}
            className={`w-full py-3 mt-3 rounded-xl font-semibold text-white text-sm sm:text-base transition ${
              loading
                ? "bg-purple-400 cursor-not-allowed"
                : "bg-purple-700 hover:bg-purple-800 shadow-md hover:shadow-lg"
            }`}
          >
            {loading ? "Signing in..." : "Sign In"}
          </Motion.button>

          {/* Verify Account */}
          {verifyEmail && (
            <Motion.button
              whileHover={{ scale: 1.03 }}
              onClick={goToVerify}
              disabled={loading}
              className="w-full mt-3 py-3 bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-semibold rounded-xl transition shadow-md hover:shadow-lg"
            >
              Verify Account
            </Motion.button>
          )}

          {/* Divider */}
          <div className="flex items-center justify-center my-3">
            <div className="flex-1 border-t border-gray-300" />
            <span className="px-4 text-gray-400 text-sm">or</span>
            <div className="flex-1 border-t border-gray-300" />
          </div>

          {/* Google Button */}
          {googleReady ? (
            <div className="w-full flex justify-center min-h-[50px]">
              <div ref={googleButtonRef} />
            </div>
          ) : (
            <div className="text-center text-gray-400 text-sm">
              Loading Google…
            </div>
          )}

          {/* Links */}
          <div className="text-center text-gray-600 text-sm mt-4 sm:mt-6 space-y-2">
            <p>
              Don’t have an account?{" "}
              <a
                href="/register"
                className="text-purple-700 font-semibold hover:underline"
              >
                Register here
              </a>
            </p>
            <p>
              <a
                href="/forgot-password"
                className="text-purple-700 font-semibold hover:underline"
              >
                Forgot Password?
              </a>
            </p>
          </div>
        </form>
      </Motion.div>
    </div>
  );
}
