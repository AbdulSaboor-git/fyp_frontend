"use client";

import { use, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useSearchParams, useRouter } from "next/navigation";
import { motion as Motion } from "framer-motion";
import { toast, ToastContainer } from "react-toastify";
import { Lock } from "lucide-react";
import "react-toastify/dist/ReactToastify.css";
import LoadingPage from "@/app/loading";

export default function ResetPassword() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const token = searchParams.get("token");
  const email = searchParams.get("email");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    if (!token || !email) {
      router.replace("/login");
    } else setAllowed(true);
  }, [token, email, router]);

  if (!allowed) {
    return <LoadingPage />;
  }

  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match!", { position: "top-center" });
      return;
    }

    setLoading(true);
    try {
      const response = await apiFetch("/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.error || "Failed to reset password.", {
          position: "top-center",
        });
        return;
      }

      // Clear form
      setConfirmPassword("");
      setNewPassword("");
      setTimeout(() => {
        router.replace("/reset-password-successful?status=success");
      }, 50);
    } catch (error) {
      toast.error("Something went wrong. Please try again.", {
        position: "top-center",
      });
      console.error("Reset password error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-fixed bg-contain sm:bg-cover sm:bg-center "
      style={{
        backgroundImage: "url('/images/bg.jpg')",
      }}
    >
      {/* Card */}
      <Motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative bg-white/90 backdrop-blur-xl rounded-3xl w-full max-w-md p-8 sm:p-10 text-center shadow shadow-purple-300"
      >
        {/* Icon */}
        <div className="flex flex-col items-center mb-6">
          <div className="p-4 rounded-full bg-purple-100">
            <Lock className="w-10 h-10 text-purple-700" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mt-4">
            Reset Your Password
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            Enter a new password for{" "}
            <span className="font-semibold">{email || "your account"}</span>
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleResetPassword} className="space-y-5 text-left">
          <div>
            <label className="block text-gray-700 font-semibold mb-2 text-sm">
              New Password
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              disabled={loading}
              placeholder="Enter new password"
              className="w-full px-4 py-3 text-sm sm:text-base rounded-xl border border-gray-300 focus:border-purple-600 focus:ring-2 focus:ring-purple-200 transition outline-none"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2 text-sm">
              Confirm Password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              disabled={loading}
              placeholder="Re-enter new password"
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
            {loading ? "Resetting Password..." : "Reset Password"}
          </Motion.button>
        </form>

        {/* Back to login */}
        <Motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => router.push("/login")}
          disabled={loading}
          className="w-full mt-3 py-3 bg-white border border-gray-300 text-gray-700 hover:bg-gray-100 rounded-xl font-semibold transition-all shadow-md hover:shadow-lg text-sm sm:text-base"
        >
          Back to Login
        </Motion.button>
      </Motion.div>
    </div>
  );
}
