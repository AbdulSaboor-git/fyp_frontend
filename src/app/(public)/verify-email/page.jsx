"use client";

import { useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useRouter, useSearchParams } from "next/navigation";
import { motion as Motion } from "framer-motion";
import { apiFetch } from "@/lib/api";
import { MailCheck, RefreshCcw, LogIn } from "lucide-react";
import LoadingPage from "@/app/loading";

export default function VerifyEmailPage() {
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const router = useRouter();
  const searchParams = useSearchParams();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const emailParam = searchParams.get("email");
    const tokenParam = searchParams.get("token");

    if (!emailParam && !tokenParam) {
      // Redirect instantly if params are no available
      router.replace("/login");
      return;
    }

    setEmail(emailParam);
    setToken(tokenParam);
    setAllowed(true);
  }, [searchParams, router]);

  if (!allowed) {
    return <LoadingPage />;
  }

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

      if (!response.ok) {
        toast.error(
          data.message ||
            data.error ||
            "Email verification failed. Please try again.",
          { position: "top-center" }
        );
        return;
      }
      // Redirect with verification flag
      setTimeout(() => {
        router.push("/verified-email?verified=true");
      }, 50);
    } catch (error) {
      console.error("Email verification error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!email) {
      toast.error("Missing email address.", {
        position: "top-center",
      });
      return;
    }

    setResending(true);
    try {
      const res = await apiFetch("/auth/resend-verification", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok)
        toast.success("Verification email sent!", { position: "top-center" });
      else
        toast.error(data.error || "Failed to send email", {
          position: "top-center",
        });
    } catch {
      toast.error("Error connecting to server");
    } finally {
      setResending(false);
    }
  };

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
        className="relative bg-white/90 backdrop-blur-xl rounded-3xl w-full max-w-md p-8 sm:p-10 text-center shadow shadow-purple-300"
      >
        {/* Header */}
        <Motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, type: "spring" }}
          className="flex flex-col items-center mb-6"
        >
          <MailCheck className="w-16 h-16 text-purple-600 mb-3" />
          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            Verify Your Email
          </h2>
          <p className="text-gray-600 text-sm max-w-sm">
            Please click below to verify your email address and activate your
            account.{" "}
            {email && token && (
              <span>
                If the verification link has expired, you can also resend the
                verification.
              </span>
            )}
          </p>
        </Motion.div>

        {email && !token && (
          <Motion.button
            whileHover={!resending ? { scale: 1.05 } : {}}
            whileTap={!resending ? { scale: 0.95 } : {}}
            onClick={handleResendVerification}
            disabled={loading || resending}
            className={`w-full py-3 rounded-lg font-semibold text-white transition-all duration-300 ${
              resending
                ? "bg-purple-400 cursor-not-allowed"
                : "bg-purple-600 hover:bg-purple-700 cursor-pointer shadow-md hover:shadow-lg"
            }`}
          >
            {resending ? "Sending..." : "Send Verification Email"}
          </Motion.button>
        )}

        {/* ✅ Verify Button */}
        {token && email && (
          <Motion.button
            whileHover={!loading ? { scale: 1.05 } : {}}
            whileTap={!loading ? { scale: 0.95 } : {}}
            onClick={handleVerify}
            disabled={loading || resending}
            className={`w-full py-3 rounded-lg font-semibold text-white transition-all duration-300 ${
              loading
                ? "bg-purple-400 cursor-not-allowed"
                : "bg-purple-600 hover:bg-purple-700 cursor-pointer shadow-md hover:shadow-lg"
            }`}
          >
            {loading ? "Verifying..." : "Verify Email"}
          </Motion.button>
        )}

        {/* ✅ Resend Verification Button */}
        {token && email && (
          <Motion.button
            whileHover={!resending ? { scale: 1.05 } : {}}
            whileTap={!resending ? { scale: 0.95 } : {}}
            onClick={handleResendVerification}
            disabled={resending || loading}
            className={`w-full py-3 mt-3 rounded-lg font-semibold transition-all ${
              resending
                ? "bg-yellow-300 cursor-not-allowed"
                : "bg-yellow-400 hover:bg-yellow-500 text-gray-900 cursor-pointer shadow-md hover:shadow-lg"
            } flex items-center justify-center gap-2`}
          >
            <RefreshCcw className="w-5 h-5" />
            {resending ? "Resending..." : "Resend Verification Email"}
          </Motion.button>
        )}
        {/* ✅ Back to Login */}
        <Motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => router.push("/login")}
          className="w-full py-3 mt-3 rounded-lg cursor-pointer font-semibold border shadow-md hover:shadow-lg border-gray-300 text-gray-700 bg-white hover:bg-gray-100 transition-all flex items-center justify-center gap-2"
        >
          <LogIn className="w-5 h-5" />
          Return to Login
        </Motion.button>
      </Motion.div>
    </div>
  );
}
