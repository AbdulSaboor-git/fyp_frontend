"use client";

import { useEffect, useState, useRef } from "react";
import { motion as Motion } from "framer-motion";
import { toast } from "react-toastify";
import {
  User,
  Mail,
  ShieldCheck,
  Clock,
  Loader2,
  CalendarDays,
  RefreshCcw,
} from "lucide-react";
import { getUserProfile } from "@/lib/auth";

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const BACKEND_URL =
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4000";

  const toastShown = useRef(false);

  const fetchUserData = async () => {
    try {
<<<<<<< HEAD
      const token = localStorage.getItem("accessToken");

      const res = await fetch(`${BACKEND_URL}/api/auth/me`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        credentials: "include",
      });

      const data = await res.json();

<<<<<<< HEAD
      if (!res.ok) {
        throw new Error(data.message || "Failed to load profile");
      }

      setUser(data.user);
=======
      if (data) setUser(data);
>>>>>>> f6512a2 (Enhance user profile handling by adding getUserProfileFromLocalStorage and updating state management in HomePage and ProfilePage)
=======
      // const token = localStorage.getItem("accessToken");

      // const res = await fetch(`${BACKEND_URL}/api/auth/me`, {
      //   method: "GET",
      //   headers: {
      //     Authorization: `Bearer ${token}`,
      //     "Content-Type": "application/json",
      //   },
      //   credentials: "include",
      // });

      const data = await getUserProfile();

      if (data) setUser(data);
>>>>>>> 8ee3b294790d46af17d17f2a628c3b7257e7f6e6

      // ✅ show toast only once
      if (!toastShown.current) {
        // toast.success("Profile loaded successfully!", {
        //   position: "top-center",
        //   autoClose: 600,
        // });
        toastShown.current = true;
      }
    } catch (err) {
      toast.error(err.message || "❌ Something went wrong", {
        position: "top-center",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserData();
  }, []);

<<<<<<< HEAD
  if (loading) {
=======
  if (loading || !user) {
>>>>>>> 8ee3b294790d46af17d17f2a628c3b7257e7f6e6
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
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-lg w-full bg-white rounded-2xl shadow-lg border border-gray-100 p-8 relative"
      >
        {/* Avatar Section */}
        <div className="flex flex-col items-center">
          <Motion.img
            src={
              user.avatarUrl ||
              `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`
            }
            alt="avatar"
            className="w-28 h-28 rounded-full shadow-md border-4 border-purple-100"
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.4 }}
          />
          <h2 className="text-2xl font-semibold text-gray-800 mt-3">
            {user.name}
          </h2>
          <p className="text-gray-500 text-sm">@{user.email.split("@")[0]}</p>
        </div>

        {/* Info Section */}
        <div className="mt-6 space-y-4">
          <InfoRow icon={Mail} label="Email" value={user.email} />
          <InfoRow
            icon={ShieldCheck}
            label="Verified"
            value={user.verified ? "Yes ✅" : "No ❌"}
            highlight={user.verified ? "text-green-600" : "text-red-500"}
          />
          <InfoRow
            icon={User}
            label="Auth Provider"
            value={user.authProvider || "Email"}
          />
          <InfoRow
            icon={Clock}
            label="Last Login"
            value={
              user.lastLogin ? new Date(user.lastLogin).toLocaleString() : "N/A"
            }
          />
          <InfoRow
            icon={CalendarDays}
            label="Joined"
            value={new Date(user.createdAt).toLocaleDateString()}
          />
          <InfoRow
            icon={RefreshCcw}
            label="Last Updated"
            value={new Date(user.updatedAt).toLocaleDateString()}
          />

          {/* Linked Accounts */}
          {user.accounts && user.accounts.length > 0 && (
            <div className="pt-3">
              <p className="text-gray-700 font-medium mb-2">Linked Accounts:</p>
              <ul className="list-disc list-inside text-gray-600 text-sm">
                {user.accounts.map((acc, i) => (
                  <li key={i}>{acc.provider}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </Motion.div>
    </div>
  );
}

// Reusable info row component
function InfoRow({ icon: Icon, label, value, highlight }) {
  return (
    <div className="flex items-center justify-between border-b border-gray-100 pb-3">
      <div className="flex items-center gap-3">
        <Icon className="w-5 h-5 text-purple-600" />
        <span className="text-gray-700 font-medium">{label}</span>
      </div>
      <span className={`text-sm text-gray-600 ${highlight || ""}`}>
        {value}
      </span>
    </div>
  );
}
