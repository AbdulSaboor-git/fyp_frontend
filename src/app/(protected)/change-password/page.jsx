"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion as Motion } from "framer-motion";
import { toast } from "react-toastify";
import { Eye, EyeOff, LockKeyhole, KeyRound, Lock } from "lucide-react";
import { apiFetch } from "@/lib/api";

export default function ChangePassword() {
  const router = useRouter();

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [loading, setLoading] = useState(false);

  const [strength, setStrength] = useState({
    label: "",
    color: "bg-gray-300",
    width: "0%",
  });

  // ===== Password Strength Logic =====
  const evaluateStrength = (password) => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    switch (score) {
      case 0:
      case 1:
        return { label: "Weak", color: "bg-red-500", width: "25%" };
      case 2:
        return { label: "Moderate", color: "bg-yellow-500", width: "50%" };
      case 3:
        return { label: "Strong", color: "bg-blue-500", width: "75%" };
      case 4:
        return { label: "Very Strong", color: "bg-green-500", width: "100%" };
      default:
        return { label: "", color: "bg-gray-300", width: "0%" };
    }
  };

  const handleNewPassword = (value) => {
    setNewPassword(value);
    setStrength(evaluateStrength(value));
  };

  //  Logout
  const handleLogout = async () => {
    try {
      const refreshToken = localStorage.getItem("refreshToken");

      const res = await apiFetch("/auth/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Logout failed.");

      setTimeout(
        () => router.push("/change-password-successful?status=success"),
        2500
      );
    } catch (err) {
      toast.error(err.message || "Logout failed.");
    } finally {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (!oldPassword || !newPassword) {
      toast.error("⚠️ Please fill in all fields.", { position: "top-center" });
      return;
    }

    if (newPassword.length < 8) {
      toast.error("🔒 Password must be at least 8 characters.", {
        position: "top-center",
      });
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem("accessToken");

      const response = await apiFetch("/auth/change-password", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ oldPassword, newPassword }),
      });

      toast.success(response.message || "✅ Password changed successfully!", {
        position: "top-center",
        autoClose: 2000,
      });

      setOldPassword("");
      setNewPassword("");
      setStrength({ label: "", color: "bg-gray-300", width: "0%" });

      handleLogout();
      // setTimeout(
      //   () => router.push("/change-password-successful?status=success"),
      //   2500
      // );
    } catch (error) {
      toast.error(error.message || "❌ Something went wrong, try again", {
        position: "top-center",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="flex items-center justify-center bg-cover bg-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4"
      style={{
        backgroundImage: "url('/images/bg.jpg')",
      }}
    >
      <Motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8 border border-gray-100"
      >
        <div className="flex items-center justify-center mb-6">
          <LockKeyhole className="w-10 h-10 text-purple-600 mr-2" />
          <h2 className="text-2xl font-semibold text-gray-800">
            Change Password
          </h2>
        </div>

        <form onSubmit={handleChangePassword} className="space-y-5">
          {/* Old Password */}
          <div>
            <label className="block text-gray-700 mb-1 font-medium">
              Old Password
            </label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
              <input
                type={showOld ? "text" : "password"}
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:outline-none"
                placeholder="Enter your old password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
              />
              <div
                className="absolute right-3 top-2.5 cursor-pointer text-gray-500 hover:text-purple-600 transition"
                onClick={() => setShowOld(!showOld)}
              >
                {showOld ? <Eye size={20} /> : <EyeOff size={20} />}
              </div>
            </div>
          </div>

          {/* New Password */}
          <div>
            <label className="block text-gray-700 mb-1 font-medium">
              New Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
              <input
                type={showNew ? "text" : "password"}
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:outline-none"
                placeholder="Enter your new password"
                value={newPassword}
                onChange={(e) => handleNewPassword(e.target.value)}
              />
              <div
                className="absolute right-3 top-2.5 cursor-pointer text-gray-500 hover:text-purple-600 transition"
                onClick={() => setShowNew(!showNew)}
              >
                {showNew ? <Eye size={20} /> : <EyeOff size={20} />}
              </div>
            </div>

            {newPassword && (
              <div className="mt-3">
                <div className="flex justify-between mb-1 text-sm">
                  <span className="text-gray-600">Strength:</span>
                  <Motion.span
                    key={strength.label}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={`font-medium ${strength.color.replace(
                      "bg-",
                      "text-"
                    )}`}
                  >
                    {strength.label}
                  </Motion.span>
                </div>
                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                  <Motion.div
                    initial={{ width: 0 }}
                    animate={{ width: strength.width }}
                    transition={{ duration: 0.4 }}
                    className={`h-2 rounded-full ${strength.color}`}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Submit Button */}
          <Motion.button
            whileTap={{ scale: 0.97 }}
            disabled={loading}
            className={`w-full py-3 cursor-pointer rounded-xl font-medium text-white bg-gradient-to-r from-purple-600 to-indigo-600 shadow-md hover:opacity-90 transition ${
              loading ? "opacity-70 cursor-not-allowed" : ""
            }`}
          >
            {loading ? "Updating..." : "Change Password"}
          </Motion.button>
        </form>
      </Motion.div>
    </div>
  );
}
