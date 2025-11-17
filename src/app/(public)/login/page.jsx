"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { motion as Motion } from "framer-motion";
import { IoEye, IoEyeOff } from "react-icons/io5";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [verifyEmail, setVerifyEmail] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const googleButtonRef = useRef(null);
  const router = useRouter();

  // Google Sign-In init
  useEffect(() => {
    if (window.google && googleButtonRef.current) {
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
    }
  }, []);

  async function handleGoogleResponse(response) {
    try {
      setLoading(true);
      toast.info("Signing in with Google...");
      const res = await apiFetch("/auth/google-login", {
        method: "POST",
        body: JSON.stringify({ credential: response.credential }),
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem("accessToken", data.accessToken);
        localStorage.setItem("refreshToken", data.refreshToken);
        router.push("/");
      } else {
        toast.error(data.message || "Google login failed");
      }
    } catch (err) {
      toast.error("Google login failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.email || !form.password) {
      toast.error("Please fill in all fields");
      return;
    }
    setLoading(true);
    try {
      const res = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify(form),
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
      if (res.ok) {
        localStorage.setItem("accessToken", data.accessToken);
        localStorage.setItem("refreshToken", data.refreshToken);
        // toast.success("Login successful!");
        setSignedIn(true);
        router.push("/");
      } else {
        console.log(data.error);
        toast.error(data.error || "Login failed");
      }
    } catch {
      toast.error("Something went wrong!");
    } finally {
      setLoading(false);
    }
  }

  function verifAccount() {
    router.push(`/verify-email?email=${encodeURIComponent(form.email)}`);
  }

  // async function resendEmail() {
  //   setSendingEmail(true);
  //   try {
  //     const res = await apiFetch("/auth/resend-verification", {
  //       method: "POST",
  //       body: JSON.stringify({ email: form.email }),
  //     });
  //     const data = await res.json();
  //     if (res.ok) toast.success("Verification email sent!");
  //     else toast.error(data.error || "Failed to send email");
  //   } catch {
  //     toast.error("Error connecting to server");
  //   } finally {
  //     setSendingEmail(false);
  //   }
  // }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-fixed bg-contain sm:bg-cover sm:bg-center "
      style={{
        backgroundImage: "url('/images/bg.jpg')",
      }}
    >
      <Motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-white/90 backdrop-blur-xl rounded-3xl w-full max-w-md p-8 sm:p-10 shadow shadow-purple-300 "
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
              placeholder="you@example.com"
              id="email"
              value={form.email}
              spellCheck="false"
              autoComplete="email"
              disabled={loading || signedIn || sendingEmail}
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
                disabled={loading || signedIn || sendingEmail}
                id="password"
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
          {/* Submit Button */}
          <div>
            <Motion.button
              whileHover={{ scale: loading ? 1 : 1.02 }}
              whileTap={{ scale: loading ? 1 : 0.98 }}
              type="submit"
              disabled={loading || signedIn || sendingEmail}
              className={`w-full py-3 mt-3 rounded-xl font-semibold text-white text-sm sm:text-base transition ${
                loading
                  ? "bg-purple-400 cursor-not-allowed"
                  : "bg-purple-700 hover:bg-purple-800 shadow-md hover:shadow-lg"
              }`}
            >
              {loading ? "Signing in..." : "Sign In"}
            </Motion.button>

            {/* Resend Email */}
            {verifyEmail && (
              <Motion.button
                whileHover={{ scale: 1.03 }}
                onClick={(e) => {
                  e.preventDefault();
                  verifAccount();
                }}
                disabled={loading || sendingEmail || signedIn}
                className="w-full mt-3 py-3 bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-semibold rounded-xl transition shadow-md hover:shadow-lg"
              >
                {sendingEmail ? "Sending..." : "Verify Account"}
              </Motion.button>
            )}
          </div>
          {/* Divider */}
          <div className="flex items-center justify-center my-3">
            <div className="flex-1 border-t border-gray-300" />
            <span className="px-4 text-gray-400 text-sm">or</span>
            <div className="flex-1 border-t border-gray-300" />
          </div>
          {/* Google Button */}
          {window.google && (
            <div className="w-full flex justify-center min-h-[50px]">
              <div ref={googleButtonRef} />
            </div>
          )}
          {/* Links */}
          <div className="text-center text-gray-600 text-sm mt-4 sm:mt-6 space-y-2">
            <p>
              Don’t have an account?{" "}
              <a
                type="button"
                href="/sign-up"
                className="text-purple-700 font-semibold hover:underline"
              >
                Register here
              </a>
            </p>
            <p>
              <a
                type="button"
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
