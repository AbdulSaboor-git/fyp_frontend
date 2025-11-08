"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/api";
import { motion as Motion } from "framer-motion";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useRouter } from "next/navigation";
import { IoMail } from "react-icons/io5";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [emailSent, setEmailSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleForgotPassword = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      toast.warning("Please enter your email address.", {
        position: "top-center",
      });
      return;
    }

    setLoading(true);
    try {
      const response = await apiFetch("/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();

      if (!response.ok) {
        if (response.status === 404)
          toast.error("Email not found. Please try again.", {
            position: "top-center",
          });
        else
          toast.error(data.error || "Failed to send reset link.", {
            position: "top-center",
          });
        return;
      }

      toast.success("Password reset link sent!", {
        position: "top-center",
      });
      setEmail("");
      setEmailSent(true);
    } catch {
      toast.error("Unable to connect to the server. Please try again later.", {
        position: "top-center",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8"
      style={{
        backgroundImage: "url('/images/bg.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <Motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-white/90 backdrop-blur-xl rounded-3xl w-full text-center max-w-md p-8 sm:p-10 shadow shadow-purple-300 "
      >
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Reset Your Password 🔑
        </h2>
        <p className="text-gray-500 mb-8 text-sm ">
          Enter your registered email address, and we’ll send you a secure link
          to reset your password.
        </p>

        <form onSubmit={handleForgotPassword} className="space-y-5">
          <div className="text-left">
            <label className="block text-gray-700 font-semibold mb-2 text-sm">
              Email Address
            </label>
            <input
              type="email"
              id="email"
              value={email}
              autoComplete="email"
              spellCheck="false"
              onChange={(e) => setEmail(e.target.value.trim())}
              disabled={loading}
              placeholder="you@example.com"
              required
              className="w-full px-4 py-3 text-sm sm:text-base rounded-xl border border-gray-300 focus:border-purple-600 focus:ring-2 focus:ring-purple-200 transition outline-none"
            />
          </div>

          <Motion.button
            whileHover={!loading ? { scale: 1.02 } : {}}
            whileTap={!loading ? { scale: 0.98 } : {}}
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-xl font-semibold text-white text-sm sm:text-base transition ${
              loading
                ? "bg-purple-400 cursor-not-allowed"
                : "bg-purple-700 hover:bg-purple-800 shadow-md hover:shadow-lg"
            }`}
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </Motion.button>
        </form>

        <Motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => router.push("/login")}
          className="w-full mt-3 py-3 bg-white border border-gray-300 text-gray-700 hover:bg-gray-100 rounded-xl font-semibold transition-all shadow-md hover:shadow-lg text-sm sm:text-base"
        >
          Back to Login
        </Motion.button>

        {emailSent && (
          <div className="mt-5 flex items-center justify-center gap-2 text-green-600 text-sm">
            <IoMail size={18} />
            <span>Check your inbox for the reset link.</span>
          </div>
        )}
      </Motion.div>
    </div>
  );
}
