"use client";

import { useEffect, useState } from "react";
import { motion as Motion } from "framer-motion";
import {
  User,
  Mail,
  ShieldCheck,
  Clock,
  CalendarDays,
  Key,
  LogOut,
  Edit2,
  Camera,
  Globe,
  Activity,
} from "lucide-react";
import { getUserProfile, logoutUser } from "@/lib/auth";
import { useRouter } from "next/navigation";
import LoadingPage from "@/app/loading";
import {
  ActionButton,
  BackButton,
  PathTrack,
} from "@/components/ui/components";
import Header from "@/components/layout/header";
import {
  ChangePasswordModal,
  EditProfileModal,
  getAccountAge,
  InfoCard,
  InformationPanel,
  SessionsModal,
  StatCard,
} from "./components/components";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [sessionsModalOpen, setSessionsModalOpen] = useState(false);

  useEffect(() => {
    async function fetchData() {
      const data = await getUserProfile();
      if (data) {
        setUser(data);
      }
      setLoading(false);
    }
    fetchData();
  }, []);

  if (loading || !user) {
    return <LoadingPage />;
  }

  const path = [
    { label: "Home", onClick: () => router.push("/") },
    { label: "Profile" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50">
      <Header user={user} />
      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 py-4 sm:pb-12 sm:pt-6">
        {/* <BackButton returnTo="Home" onClick={() => router.push("/")} /> */}
        <PathTrack path={path} className="mb-6" />

        <div className="grid w-full max-w-5xl mx-auto lg:grid-cols-3 gap-6 sm:gap-8">
          {/* Left Column - Profile Card */}
          <div className="lg:col-span-1">
            <Motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl  p-6 sm:p-8"
            >
              {/* Avatar */}
              <div className="flex flex-col items-center">
                <div className="relative group">
                  <img
                    src={
                      user.avatarUrl ||
                      `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`
                    }
                    alt="avatar"
                    className="w-24 h-24 sm:w-32 sm:h-32 rounded-full shadow-xl border-4 border-purple-100"
                  />
                  <button
                    onClick={() => setEditModalOpen(true)}
                    className="absolute bottom-0 right-0 bg-purple-600 text-white p-2 sm:p-2.5 rounded-full shadow-lg hover:bg-purple-700 transition-all transform hover:scale-110"
                  >
                    <Camera className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                </div>

                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mt-4 text-center">
                  {user.name}
                </h2>
                <p className="text-gray-500 text-xs sm:text-sm">
                  @{user.email.split("@")[0]}
                </p>

                {/* Status Badge */}
                <div className="mt-4">
                  {user.verified ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 bg-green-50 text-green-700 rounded-full text-xs sm:text-sm font-medium">
                      <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      Verified Account
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 bg-yellow-50 text-yellow-700 rounded-full text-xs sm:text-sm font-medium">
                      <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      Unverified
                    </span>
                  )}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="mt-6 sm:mt-8 space-y-2">
                <ActionButton
                  icon={Edit2}
                  label="Edit Profile"
                  onClick={() => setEditModalOpen(true)}
                />
                <ActionButton
                  icon={Key}
                  label="Change Password"
                  onClick={() => setPasswordModalOpen(true)}
                />
                <ActionButton
                  icon={Activity}
                  label="Active Sessions"
                  onClick={() => setSessionsModalOpen(true)}
                />
                <ActionButton
                  icon={LogOut}
                  label="Logout"
                  onClick={async () => {
                    await logoutUser();
                    router.push("/login");
                  }}
                  variant="danger"
                />
              </div>
            </Motion.div>
          </div>

          {/* Right Column - Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Account Information */}
            <InformationPanel icon={User} title={"Account Information"}>
              <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
                <InfoCard
                  icon={Mail}
                  label="Email Address"
                  value={user.email}
                />
                <InfoCard
                  icon={Clock}
                  label="Last Login"
                  value={
                    user.lastLogin
                      ? new Date(user.lastLogin).toLocaleString()
                      : "N/A"
                  }
                />
                <InfoCard
                  icon={CalendarDays}
                  label="Member Since"
                  value={new Date(user.createdAt).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                />
              </div>
            </InformationPanel>

            {/* Linked Accounts */}
            {user.accounts && user.accounts.length > 0 && (
              <InformationPanel icon={Globe} title={"Linked Accounts"}>
                <div className="space-y-3">
                  {user.accounts.map((acc, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-3 sm:p-4 bg-white rounded-xl gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <Globe className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-gray-900 capitalize text-sm sm:text-base truncate">
                            {acc.provider}
                          </p>
                          {acc.email && (
                            <p className="text-xs sm:text-sm text-gray-500 truncate">
                              {acc.email}
                            </p>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-green-600 bg-green-50 px-2 sm:px-3 py-1 rounded-full font-medium whitespace-nowrap flex-shrink-0">
                        Connected
                      </span>
                    </div>
                  ))}
                </div>
              </InformationPanel>
            )}

            {/* Account Stats */}
            <Motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-gradient-to-br from-purple-600 to-pink-600 rounded-2xl shadow-black/20 shadow-lg p-6 sm:p-8 text-white"
            >
              <h3 className="text-lg sm:text-xl font-bold mb-4 sm:mb-6">
                Account Statistics
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
                <StatCard label="Resumes Uploaded" value="0" />
                <StatCard label="Jobs Matched" value="0" />
                <StatCard
                  label="Account Age"
                  value={getAccountAge(user.createdAt)}
                />
              </div>
            </Motion.div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <EditProfileModal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        user={user}
        setUser={setUser}
      />

      <ChangePasswordModal
        isOpen={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
      />

      <SessionsModal
        isOpen={sessionsModalOpen}
        onClose={() => setSessionsModalOpen(false)}
      />
    </div>
  );
}
