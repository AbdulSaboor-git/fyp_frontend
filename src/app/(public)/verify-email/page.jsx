"use client";

import { useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useRouter, useSearchParams } from "next/navigation";
import { motion as Motion } from "framer-motion";
import { apiFetch } from "@/lib/api";

export default function VerifyEmailPage() {
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const emailParam = searchParams.get("email");
    const tokenParam = searchParams.get("token");
    setEmail(emailParam || "");
    setToken(tokenParam || "");
  }, [searchParams]);

  const handleVerify = async () => {
    if (!token || !email) {
      toast.error("Invalid verification link!", { position: "top-center" });
      return;
    }

    setLoading(true);
    try {
      const response = await apiFetch("/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, email }),
      });
      const data = await response.json();

      toast.success(data.message, {
        position: "top-center",
        autoClose: 2000,
      });

      setTimeout(() => {
        router.push("/verified-email");
      }, 2000);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Verification failed. Try again.",
        { position: "top-center", autoClose: 1000 }
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!email) {
      toast.error("Email is missing. Please sign up again.", {
        position: "top-center",
      });
      return;
    }

    setResending(true);
    try {
      const response = await apiFetch("/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();

      toast.success(data.message, {
        position: "top-center",
        autoClose: 2000,
      });

      setTimeout(() => {
        router.push("/login");
      }, 3000);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to resend verification. Try again.",
        { position: "top-center", autoClose: 1000 }
      );
    } finally {
      setResending(false);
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
        initial={{ opacity: 0, y: 50 }}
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
          Verify Your Email 📧
        </Motion.h2>

        <p className="text-gray-600 mb-8 text-sm">
          Please click the button below to verify your email address and
          activate your account. If you don’t see the email, check your spam
          folder.
        </p>

        {/* ✅ Verify Email Button */}
        <Motion.button
          whileHover={!loading ? { scale: 1.05 } : {}}
          whileTap={!loading ? { scale: 0.95 } : {}}
          onClick={handleVerify}
          disabled={loading}
          className={`w-full py-3 rounded-lg font-semibold transition-all duration-300 ${
            loading
              ? "bg-blue-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
          }`}
        >
          {loading ? "Verifying..." : "Verify Email"}
        </Motion.button>

        {/* ✅ Resend Verification Button */}
        <Motion.button
          whileHover={!resending ? { scale: 1.05 } : {}}
          whileTap={!resending ? { scale: 0.95 } : {}}
          onClick={handleResendVerification}
          disabled={resending}
          className={`w-full py-3 mt-4 rounded-lg font-semibold transition-all ${
            resending
              ? "bg-yellow-300 cursor-not-allowed"
              : "bg-yellow-400 hover:bg-yellow-500 text-gray-900 cursor-pointer"
          }`}
        >
          {resending ? "Resending..." : "Resend Verification Email"}
        </Motion.button>

        {/* ✅ Back to Login Button */}
        <Motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => router.push("/login")}
          className="w-full py-3 mt-4 rounded-lg cursor-pointer font-semibold border border-gray-300 text-gray-700 bg-white hover:bg-gray-100 transition-all"
        >
          Return to Login
        </Motion.button>
      </Motion.div>

      <ToastContainer closeButton={false} />
    </div>
  );
}
