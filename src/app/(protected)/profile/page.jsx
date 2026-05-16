"use client";

import { useActionState, useEffect, useState } from "react";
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
  Briefcase,
  BookmarkIcon,
  TrendingUp,
  Crown,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { getUserProfile, logoutUser } from "@/lib/auth";
import { useRouter } from "next/navigation";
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

  if (loading && !user) {
    return <LoadingPage />;
  }

  const HistoryPages=[
    {
      icon:FileText,
      title:"Built Resumes",
      description:"Resumes you created from scratch",
      onClick:"/tools/resume-builder/saved",
      color:"from-blue-500 to-blue-600",
    }, 
    {
      icon:FileText,
      title:"Parsed Resumes",
      description:"Uploaded and parsed resumes",
      onClick:"/tools/resume-parser/saved",
      color:"from-purple-500 to-purple-600",
    },
    {
      icon:TrendingUp,
      title:"Optimized Resumes",
      description:"Resumes optimized for ATS",
      onClick:"/tools/optimize-resume/saved",
      color:"from-pink-500 to-pink-600",
    },
    {
      icon:BookmarkIcon,
      title:"Saved Jobs",
      description:"Your bookmarked job listings",
      onClick:"/tools/job-search-and-insights/bookmarks",
      color:"from-orange-500 to-orange-600",
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 py-4 sm:pb-12 sm:pt-6">
        <AutoBreadcrumb />

        {/* Header Section */}
        <Motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="my-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
                Profile
              </h1>
              <p className="text-gray-600 mt-2">
                Manage your account and preferences
              </p>
            </div>
          </div>
        </Motion.div>

        {/* Main Grid */}
        <div className="grid w-full max-w-7xl mx-auto lg:grid-cols-4 gap-6 sm:gap-8">
          {/* Left Column - Profile Card */}
          <div className="lg:col-span-1">
            <Motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 sticky top-8"
            >
              {/* Avatar */}
              <div className="flex flex-col items-center">
                <div className="relative group mb-4">
                  <img
                    src={
                      user.avatarUrl ||
                      `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`
                    }
                    alt="avatar"
                    className="w-24 h-24 sm:w-32 sm:h-32 rounded-full shadow-xl border-4 border-purple-100 object-cover"
                  />
                  <button
                    onClick={() => setEditModalOpen(true)}
                    className="absolute bottom-0.5 right-0.5 bg-purple-600 text-white p-2 sm:p-2.5 rounded-full shadow-lg hover:bg-purple-700 transition-all transform hover:scale-110"
                  >
                    <Camera className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                </div>

                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 text-center">
                  {user.name}
                </h2>
                <p className="text-gray-500 text-xs sm:text-sm mt-1">
                  @{user.email.split("@")[0]}
                </p>

                {/* Status Badge */}
                <div className="mt-4">
                  {user.verified ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-700 rounded-full text-xs sm:text-sm font-medium border border-green-200">
                      <CheckCircle className="w-4 h-4" />
                      Verified
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-yellow-50 text-yellow-700 rounded-full text-xs sm:text-sm font-medium border border-yellow-200">
                      <AlertCircle className="w-4 h-4" />
                      Unverified
                    </span>
                  )}
                </div>

                {/* Plan Badge */}
                {user.plan && (
                  <div className="mt-3">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-purple-50 to-blue-50 text-purple-700 rounded-full text-xs sm:text-sm font-medium border border-purple-200">
                      <Crown className="w-4 h-4" />
                      {user.plan.charAt(0).toUpperCase() + user.plan.slice(1)}
                    </span>
                  </div>
                )}
              </div>

              {/* Quick Actions */}
              <div className="mt-8 space-y-2">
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
          <div className="lg:col-span-3 space-y-6">
            {/* Account Information */}
            <InformationPanel icon={User} title="Account Information">
              <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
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
                <div className="p-4 bg-gradient-to-r from-blue-50 to-blue-50 rounded-xl border border-blue-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <Mail className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">
                          Email & Password
                        </p>
                        <p className="text-xs text-gray-600">{user.email}</p>
                      </div>
                    </div>
                    <span className="text-xs bg-blue-600 text-white px-3 py-1 rounded-full font-medium">
                      Primary
                    </span>
                  </div>
                </div>
                {user.accounts && user.accounts.length > 0 && (
                  <>
                    {user.accounts.map((acc, i) => (
                      <div
                        key={i}
                        className="p-4 bg-white rounded-xl border border-gray-200 hover:border-purple-300 transition"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                              <Globe className="w-5 h-5 text-purple-600" />
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900 capitalize text-sm">
                                {acc.provider}
                              </p>
                              {acc.email && (
                                <p className="text-xs text-gray-600">
                                  {acc.email}
                                </p>
                              )}
                            </div>
                          </div>
                          <span className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full font-medium">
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
              <div className="grid sm:grid-cols-2 gap-4">
                {
                  HistoryPages.map((item, i) => (
                    <QuickLinkCard
                      key={i}
                      icon={item.icon}
                      title={item.title}
                      description={item.description}
                      onClick={() => router.push(item.onClick)}
                      color={item.color}
                    />
                  ))
                }
              </div>
            </InformationPanel>

            {/* Account Statistics */}
            <Motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-gradient-to-br from-purple-600 via-blue-600 to-pink-600 rounded-2xl shadow-xl shadow-black/20 p-6 sm:p-8 text-white"
            >
              <h3 className="text-lg sm:text-xl font-bold mb-6">
                Account Statistics
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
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
        userId={user?.id}
      />
    </div>
  );
}
