"use client";

import { useState } from "react";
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
  FileText,
  BookmarkIcon,
  TrendingUp,
  Crown,
  CheckCircle,
  AlertCircle,
  BarChart3,
} from "lucide-react";
import { logoutUser } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { ActionButton } from "@/components/ui/components";
import {
  ChangePasswordModal,
  EditProfileModal,
  getAccountAge,
  InfoCard,
  InformationPanel,
  SessionsModal,
  StatCard,
  QuickLinkCard,
} from "./components/components";
import LoadingPage from "@/app/loading";
import { useAuth } from "@/context/AuthProvider";
import AutoBreadcrumb from "@/components/layout/autoBreadcrumb";

export default function ProfilePage() {
  const router = useRouter();
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [sessionsModalOpen, setSessionsModalOpen] = useState(false);
  const { user, setUser, loading } = useAuth();

  if (loading || !user) {
    return <LoadingPage />;
  }

  const HistoryPages = [
    {
      icon: FileText,
      title: "Built Resumes",
      description: "Resumes you created from scratch",
      onClick: "/tools/resume-builder/saved",
      color: "from-blue-500 to-blue-600",
    },
    {
      icon: FileText,
      title: "Parsed Resumes",
      description: "Uploaded and parsed resumes",
      onClick: "/tools/resume-parser/saved",
      color: "from-purple-500 to-purple-600",
    },
    {
      icon: TrendingUp,
      title: "Optimized Resumes",
      description: "Resumes optimized for ATS",
      onClick: "/tools/optimize-resume/saved",
      color: "from-pink-500 to-pink-600",
    },
    {
      icon: BookmarkIcon,
      title: "Saved Jobs",
      description: "Your bookmarked job listings",
      onClick: "/tools/job-search-and-insights/bookmarks",
      color: "from-orange-500 to-orange-600",
    },
  ];

  return (
    <div className="min-h-screen bg-[#fafafa] overflow-x-clip">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:pb-12 sm:pt-6">
        <AutoBreadcrumb />

        {/* Header Section */}
        <Motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="my-6 sm:my-8"
        >
          <h1 className="text-2xl sm:text-4xl font-bold text-gray-900">
            Profile
          </h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1.5">
            Manage your account and preferences
          </p>
        </Motion.div>

        {/* Main Grid */}
        <div className="grid w-full grid-cols-1 lg:grid-cols-4 gap-6 sm:gap-8">
          {/* Left Column - Profile Card */}
          <div className="lg:col-span-1 min-w-0">
            <Motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl border border-gray-200 shadow-xs p-5 sm:p-6 lg:sticky lg:top-24"
            >
              {/* Avatar */}
              <div className="flex flex-col items-center">
                <div className="relative group mb-4">
                  <img
                    src={
                      user.avatarUrl ||
                      `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user.name || "user")}`
                    }
                    alt="avatar"
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-full shadow-md border-4 border-purple-100 object-cover"
                  />
                  <button
                    type="button"
                    aria-label="Edit profile picture"
                    onClick={() => setEditModalOpen(true)}
                    className="absolute bottom-0.5 right-0.5 bg-purple-600 text-white p-2 rounded-full shadow-md hover:bg-purple-700 transition-all transform hover:scale-105"
                  >
                    <Camera className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                </div>

                <h2 className="text-lg sm:text-xl font-bold text-gray-900 text-center break-words max-w-full">
                  {user.name}
                </h2>
                <p className="text-gray-500 text-xs sm:text-sm mt-1 break-all text-center max-w-full">
                  @{user.email?.split("@")[0]}
                </p>

                {/* Badges */}
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  {user.verified ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs font-medium border border-green-200">
                      <CheckCircle className="w-3.5 h-3.5" />
                      Verified
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-700 rounded-full text-xs font-medium border border-amber-200">
                      <AlertCircle className="w-3.5 h-3.5" />
                      Unverified
                    </span>
                  )}

                  {user.plan && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-xs font-medium border border-purple-200">
                      <Crown className="w-3.5 h-3.5" />
                      {user.plan.charAt(0).toUpperCase() + user.plan.slice(1)}
                    </span>
                  )}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="mt-6 space-y-2">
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
          <div className="lg:col-span-3 space-y-6 min-w-0">
            {/* Account Information */}
            <InformationPanel icon={User} title="Account Information">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-5">
                <InfoCard
                  icon={Mail}
                  label="Email Address"
                  value={user.email}
                />
                <InfoCard
                  icon={ShieldCheck}
                  label="Account Status"
                  value={
                    user.status
                      ? user.status.charAt(0).toUpperCase() +
                        user.status.slice(1)
                      : "Active"
                  }
                  highlight={user.status === "active"}
                />
                <InfoCard
                  icon={Clock}
                  label="Last Login"
                  value={
                    user.lastLogin
                      ? new Date(user.lastLogin).toLocaleString()
                      : "First login"
                  }
                />
                <InfoCard
                  icon={CalendarDays}
                  label="Member Since"
                  value={new Date(user.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                />
              </div>
            </InformationPanel>

            {/* Authentication Methods */}
            <InformationPanel icon={Globe} title="Authentication Methods">
              <div className="space-y-3">
                <div className="p-3.5 sm:p-4 bg-gray-50 rounded-xl border border-gray-200">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center shrink-0">
                        <Mail className="w-5 h-5 text-blue-600" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-gray-900 text-sm">
                          Email & Password
                        </p>
                        <p className="text-xs text-gray-600 break-all">
                          {user.email}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs bg-blue-600 text-white px-3 py-1 rounded-full font-medium shrink-0">
                      Primary
                    </span>
                  </div>
                </div>
                {user.accounts && user.accounts.length > 0 && (
                  <>
                    {user.accounts.map((acc, i) => (
                      <div
                        key={i}
                        className="p-3.5 sm:p-4 bg-white rounded-xl border border-gray-200 hover:border-purple-300 transition"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center shrink-0">
                              <Globe className="w-5 h-5 text-purple-600" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="font-semibold text-gray-900 capitalize text-sm">
                                {acc.provider}
                              </p>
                              {acc.email && (
                                <p className="text-xs text-gray-600 break-all">
                                  {acc.email}
                                </p>
                              )}
                            </div>
                          </div>
                          <span className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full font-medium shrink-0">
                            Connected
                          </span>
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </InformationPanel>

            {/* Quick Links to Resumes & Jobs */}
            <InformationPanel icon={FileText} title="Your Content">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                {HistoryPages.map((item, i) => (
                  <QuickLinkCard
                    key={i}
                    icon={item.icon}
                    title={item.title}
                    description={item.description}
                    onClick={() => router.push(item.onClick)}
                    color={item.color}
                  />
                ))}
              </div>
            </InformationPanel>

            {/* Account Statistics — light theme matching rest of app */}
            <InformationPanel icon={BarChart3} title="Account Statistics">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                <StatCard
                  label="Account Age"
                  value={getAccountAge(user.createdAt)}
                />
                <StatCard
                  label="Subscription"
                  value={
                    user.plan
                      ? user.plan.charAt(0).toUpperCase() + user.plan.slice(1)
                      : "Free"
                  }
                />
                <StatCard
                  label="Verification"
                  value={user.verified ? "Verified" : "Pending"}
                />
                <StatCard
                  label="Status"
                  value={
                    user.status
                      ? user.status.charAt(0).toUpperCase() +
                        user.status.slice(1)
                      : "Active"
                  }
                />
              </div>
            </InformationPanel>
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
        userId={user?.id}
      />
    </div>
  );
}
