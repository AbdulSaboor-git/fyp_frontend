"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/api";
import { motion as Motion } from "framer-motion";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useRouter } from "next/navigation";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleForgotPassword = async (e) => {
    e.preventDefault();

    if (!email) {
      toast.error("⚠️ Please enter your email.", { position: "top-center" });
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
      console.log(data);
      toast.success(data.message, {
        position: "top-center",
        autoClose: 2000,
      });

      setEmail("");

      // Optional: Navigate to login after email sent
      setTimeout(() => router.push("/login"), 2000);
    } catch (error) {
      console.log(error);
      const errorMessage =
        error.response?.data?.error ||
        error.response?.data?.message ||
        "❌ Something went wrong, try again";

      toast.error(errorMessage, { position: "top-center", autoClose: 1000 });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-cover bg-center flex items-center justify-center px-4"
      style={{
        backgroundImage: `url("/images/bg.jpg")`,
      }}
    >
      <Motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-white/90 backdrop-blur-lg p-10 rounded-2xl shadow-2xl w-full max-w-md text-center"
      >
        <Motion.h2
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-3xl font-bold text-gray-800 mb-4"
        >
          Forgot Password 🔑
        </Motion.h2>

        <p className="text-gray-600 mb-6 text-sm">
          Enter your email address below. We’ll send you a link to reset your
          password.
        </p>

        <form onSubmit={handleForgotPassword} className="space-y-5">
          <div className="text-left">
            <label className="block text-gray-700 font-semibold mb-2">
              Email Address
            </label>
            <input
              type="email"
              className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <Motion.button
            whileHover={!loading ? { scale: 1.03 } : {}}
            whileTap={!loading ? { scale: 0.97 } : {}}
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-lg text-white font-semibold transition-all duration-300 ${
              loading
                ? "bg-blue-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700 cursor-pointer"
            }`}
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </Motion.button>
        </form>

        <Motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => router.push("/login")}
          className="w-full py-3 mt-4 rounded-lg border border-gray-300 text-gray-700 bg-white hover:bg-gray-100 transition-all cursor-pointer font-semibold"
        >
          Back to Login
        </Motion.button>
      </Motion.div>

      <ToastContainer closeButton={false} />
    </div>
  );
}
