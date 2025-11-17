"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion as Motion } from "framer-motion";
import { toast } from "react-toastify";
import { User, Image, Save, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";

export default function UpdateProfile() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const toastShown = useRef(false);
  const [user, setUser] = useState({
    name: "",
    email: "",
    avatarUrl: "",
  });

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem("accessToken");

        if (!token) {
          toast.error("Unauthorized! Please login.", {
            position: "top-center",
          });
          router.push("/login");
          return;
        }

        const response = await apiFetch("/auth/me", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();
        setUser(data.user);

        // ✅ Show toast only the first time
        if (!toastShown.current) {
          toast.success("✅ Profile loaded successfully!", {
            position: "top-center",
            autoClose: 500,
          });
          toastShown.current = true;
        }
      } catch (error) {
        toast.error(error.message || "❌ Something went wrong, try again", {
          position: "top-center",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [router]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setUpdating(true);

    try {
      const token = localStorage.getItem("accessToken");

      const response = await apiFetch("/auth/update-profile", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: user.name,
          avatarUrl: user.avatarUrl,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem("userProfile", JSON.stringify(data.user));

        toast.success(data.message || "Profile updated successfully!", {
          position: "top-center",
          autoClose: 500,
        });
      }

      setTimeout(() => router.push("/home"), 1000);
    } catch (error) {
      toast.error(error.message || "Failed to update profile", {
        position: "top-center",
        autoClose: 1000,
      });
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-b from-[#f8f5ff] to-[#f0ebff]">
        <Motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center space-y-4"
        >
          <Loader2 className="w-10 h-10 text-purple-600 animate-spin" />
          <p className="text-gray-700 font-medium">Loading your profile...</p>
        </Motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-700 via-purple-800 to-purple-900 flex items-center justify-center px-4 py-6">
      <Motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="bg-white rounded-2xl shadow-2xl border border-purple-100 p-8 w-full max-w-md"
      >
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-6 flex items-center justify-center gap-2">
          <User className="w-6 h-6 text-purple-500" />
          Update Profile
        </h2>

        <form onSubmit={handleUpdate} className="space-y-5 text-gray-900">
          {/* Name Field */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Full Name
            </label>
            <div className="relative">
              <User
                className="absolute left-3 top-3.5 text-purple-500"
                size={18}
              />
              <input
                type="text"
                value={user.name}
                onChange={(e) => setUser({ ...user, name: e.target.value })}
                className="w-full bg-purple-50 border border-purple-200 text-gray-900 placeholder-gray-400 rounded-xl py-2.5 pl-10 pr-3 focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
                placeholder="Enter your name"
                required
              />
            </div>
          </div>

          {/* Email Field */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Email (read-only)
            </label>
            <input
              type="email"
              value={user.email}
              readOnly
              className="w-full bg-gray-100 border border-purple-100 text-gray-800 rounded-xl py-2.5 px-3 cursor-not-allowed"
            />
          </div>

          {/* Avatar URL */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Avatar URL
            </label>
            <div className="relative">
              <Image
                className="absolute left-3 top-3.5 text-purple-500"
                size={18}
              />
              <input
                type="text"
                value={user.avatarUrl || ""}
                onChange={(e) =>
                  setUser({ ...user, avatarUrl: e.target.value })
                }
                className="w-full bg-purple-50 border border-purple-200 text-gray-900 placeholder-gray-400 rounded-xl py-2.5 pl-10 pr-3 focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
                placeholder="Enter avatar image URL"
              />
            </div>
          </div>

          {/* Avatar Preview */}
          {user.avatarUrl && (
            <Motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="flex justify-center"
            >
              <img
                src={user.avatarUrl}
                alt="Avatar Preview"
                className="w-24 h-24 rounded-full border-4 border-purple-400 shadow-lg object-cover"
              />
            </Motion.div>
          )}

          {/* Submit Button */}
          <Motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            type="submit"
            disabled={updating}
            className={`w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2.5 rounded-xl shadow-lg flex items-center justify-center gap-2 transition ${
              updating ? "opacity-70 cursor-not-allowed" : ""
            }`}
          >
            <Save className="w-5 h-5" />
            {updating ? "Updating..." : "Save Changes"}
          </Motion.button>
        </form>
      </Motion.div>
    </div>
  );
}
