"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/api";
import { useSearchParams, useRouter } from "next/navigation";
import { motion as Motion } from "framer-motion";
import { Lock } from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function ResetPassword() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const token = searchParams.get("token");
  const email = searchParams.get("email");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error("❌ Passwords do not match!", {
        position: "top-center",
        autoClose: 1000,
      });
      return;
    }

    try {
      setLoading(true);
      const response = await apiFetch("/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });
      const data = await response.json();
      console.log(data);
      toast.success(data.message, {
        position: "top-center",
        autoClose: 2000,
      });

      setConfirmPassword("");
      setNewPassword("");

      setTimeout(() => router.push("/reset-password-successful"), 2000);
    } catch (error) {
      console.log(error);
      const errorMessage =
        error.response?.data?.error ||
        error.response?.data?.message ||
        "❌ Something went wrong, try again";

      toast.error(errorMessage, {
        position: "top-center",
        autoClose: 1000,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="flex items-center justify-center bg-cover bg-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4"
      style={{
        backgroundImage: `url("/images/bg.jpg")`,
      }}
    >
      <Motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="w-full max-w-md bg-white shadow-2xl rounded-2xl p-8"
      >
        <div className="flex flex-col items-center mb-6">
          <div className="bg-blue-100 p-4 rounded-full">
            <Lock className="w-10 h-10 text-blue-600" />
          </div>
          <h1 className="text-2xl font-bold mt-4 text-gray-800">
            Reset Your Password
          </h1>
          <p className="text-sm text-gray-500 mt-1 text-center">
            Enter a new password for{" "}
            <span className="font-semibold">{email || "your account"}</span>
          </p>
        </div>

        <form onSubmit={handleResetPassword} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              New Password
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
              placeholder="Enter new password"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Confirm Password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
              placeholder="Re-enter new password"
            />
          </div>

          <Motion.button
            whileHover={{ scale: loading ? 1 : 1.02 }}
            whileTap={{ scale: loading ? 1 : 0.98 }}
            disabled={loading}
            type="submit"
            className={`w-full py-3 rounded-lg text-white font-semibold transition ${
              loading
                ? "bg-blue-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700 cursor-pointer"
            }`}
          >
            {loading ? "Resetting Password..." : "Reset Password"}
          </Motion.button>
        </form>
      </Motion.div>
      <ToastContainer closeButton={false} />
    </div>
  );
}
