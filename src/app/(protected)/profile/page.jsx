"use client";

import { useEffect, useState } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { toast } from "react-toastify";
import {
  User,
  Mail,
  ShieldCheck,
  Clock,
  CalendarDays,
  Settings,
  Key,
  LogOut,
  Edit2,
  X,
  Camera,
  Save,
  ArrowLeft,
  Shield,
  Smartphone,
  Globe,
  Activity,
  Image,
  KeyIcon,
  Sun,
  Moon,
} from "lucide-react";
import { getUserProfile, logoutUser } from "@/lib/auth";
import { apiFetch } from "@/lib/api";
import { useRouter } from "next/navigation";
import LoadingPage from "@/app/loading";
import {
  Modal,
  BackButton,
  FormContainer,
  InputField,
  PasswordInput,
  PrimaryButton,
  SecondaryButton,
  Toggle,
  ToggleWithIcon,
} from "@/components/ui/components";
import Header from "@/components/layout/header";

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50">
      <Header user={user} />
      <div className="max-w-7xl mx-auto py-4 sm:pb-12 sm:pt-6 px-4 sm:px-6">
        <BackButton returnTo="Home" onClick={() => router.push("/")} />
        <div className="grid lg:grid-cols-3 gap-6 sm:gap-8">
          {/* Left Column - Profile Card */}
          <div className="lg:col-span-1">
            <Motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 sm:p-8"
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
            <Motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 sm:p-8"
            >
              <div className="flex items-center gap-3 mb-6">
                <User className="w-5 h-5 sm:w-6 sm:h-6 text-purple-600" />
                <h3 className="text-lg sm:text-xl font-bold text-gray-900">
                  Account Information
                </h3>
              </div>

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
            </Motion.div>

            {/* Linked Accounts */}
            {user.accounts && user.accounts.length > 0 && (
              <Motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 sm:p-8"
              >
                <div className="flex items-center gap-3 mb-6">
                  <Globe className="w-5 h-5 sm:w-6 sm:h-6 text-purple-600" />
                  <h3 className="text-lg sm:text-xl font-bold text-gray-900">
                    Linked Accounts
                  </h3>
                </div>

                <div className="space-y-3">
                  {user.accounts.map((acc, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-3 sm:p-4 bg-gray-50 rounded-xl gap-3"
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
              </Motion.div>
            )}

            {/* Account Stats */}
            <Motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-gradient-to-br from-purple-600 to-pink-600 rounded-2xl shadow-lg p-6 sm:p-8 text-white"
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

// Action Button Component
function ActionButton({ icon: Icon, label, onClick, variant = "default" }) {
  const variants = {
    default:
      "bg-gray-50 hover:bg-purple-50 text-gray-700 hover:text-purple-600",
    danger: "bg-red-50 hover:bg-red-100 text-red-600 hover:text-red-700",
  };

  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl transition-all font-medium text-sm sm:text-base ${variants[variant]}`}
    >
      <Icon className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
      <span className="truncate">{label}</span>
    </button>
  );
}

// Info Card Component
function InfoCard({ icon: Icon, label, value }) {
  return (
    <div className="p-3 sm:p-4 bg-gray-50 rounded-xl">
      <div className="flex items-center gap-2 mb-2">
        <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-purple-600 flex-shrink-0" />
        <span className="text-xs sm:text-sm text-gray-600 font-medium">
          {label}
        </span>
      </div>
      <p className="text-sm sm:text-base text-gray-900 font-semibold break-words">
        {value}
      </p>
    </div>
  );
}

// Stat Card Component
function StatCard({ label, value }) {
  return (
    <div className="text-center">
      <p className="text-2xl sm:text-3xl font-bold mb-1">{value}</p>
      <p className="text-xs sm:text-sm text-white/80">{label}</p>
    </div>
  );
}

// Edit Profile Modal
function EditProfileModal({ isOpen, onClose, user, setUser }) {
  const [formData, setFormData] = useState({
    name: user?.name || "",
    avatarUrl: user?.avatarUrl || "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        avatarUrl: user.avatarUrl || "",
      });
    }
  }, [user]);

  const handleSave = async () => {
    if (!formData.name.trim()) {
      toast.error("Name is required");
      return;
    }

    setSaving(true);
    try {
      const response = await apiFetch("/auth/update-profile", {
        method: "PUT",
        body: JSON.stringify({
          name: formData.name.trim(),
          avatarUrl: formData.avatarUrl.trim(),
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        localStorage.setItem("userProfile", JSON.stringify(data.user));
        toast.success(data.message || "Profile updated successfully!");
        onClose();
      } else {
        const error = await response.json();
        toast.error(error.message || "Failed to update profile");
      }
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Profile">
      <div className="space-y-4">
        <InputField
          label="Full Name"
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="John Doe"
          disabled={saving}
          icon={<User className="w-5 h-5" />}
        />
        <div>
          <InputField
            label="Avatar URL"
            type="url"
            value={formData.avatarUrl}
            onChange={(e) =>
              setFormData({ ...formData, avatarUrl: e.target.value })
            }
            placeholder="https://example.com/avatar.jpg"
            icon={<Image className="w-5 h-5" />}
          />

          {formData.avatarUrl && (
            <div className="mt-3 flex justify-center">
              <img
                src={formData.avatarUrl}
                alt="Preview"
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-4 border-purple-100"
                onError={(e) => {
                  e.target.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${formData.name}`;
                }}
              />
            </div>
          )}
        </div>

        <div className="flex flex-col-reverse sm:flex-row gap-3 pt-4">
          <SecondaryButton onClick={onClose} disabled={saving}>
            Cancel
          </SecondaryButton>
          <PrimaryButton
            onClick={handleSave}
            disabled={saving}
            loading={saving}
            icon={<Save className="w-5 h-5" />}
          >
            {saving ? "Saving" : "Save Changes"}
          </PrimaryButton>
        </div>
      </div>
    </Modal>
  );
}

// Change Password Modal
function ChangePasswordModal({ isOpen, onClose }) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [logoutAllDevices, setLogoutAllDevices] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showPasswords, setShowPasswords] = useState({
    old: false,
    new: false,
    confirm: false,
  });

  const handleClose = () => {
    setFormData({ oldPassword: "", newPassword: "", confirmPassword: "" });
    setLogoutAllDevices(true);
    setShowPasswords({ old: false, new: false, confirm: false });
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (
      !formData.oldPassword ||
      !formData.newPassword ||
      !formData.confirmPassword
    ) {
      toast.error("All fields are required");
      return;
    }

    if (formData.newPassword.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setSaving(true);
    try {
      const response = await apiFetch("/auth/change-password", {
        method: "POST",
        body: JSON.stringify({
          oldPassword: formData.oldPassword,
          newPassword: formData.newPassword,
          logoutAllDevices: logoutAllDevices,
        }),
      });

      if (response.ok) {
        if (logoutAllDevices) {
          toast.success("Password changed successfully! Login again");
          setTimeout(() => {
            logoutUser();
          }, 3000);
        } else {
          toast.success("Password changed successfully!");
        }
        handleClose();
      } else {
        const error = await response.json();
        toast.error(error.message || "Failed to change password");
      }
    } catch (error) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Change Password">
      <FormContainer>
        <PasswordInput
          label="Current Password"
          value={formData.oldPassword}
          onChange={(e) =>
            setFormData({ ...formData, oldPassword: e.target.value })
          }
          showPassword={showPasswords.old}
          onTogglePassword={() =>
            setShowPasswords({ ...showPasswords, old: !showPasswords.old })
          }
          id="old-password"
        />

        <PasswordInput
          label="New Password"
          value={formData.newPassword}
          onChange={(e) =>
            setFormData({ ...formData, newPassword: e.target.value })
          }
          showPassword={showPasswords.new}
          onTogglePassword={() =>
            setShowPasswords({ ...showPasswords, new: !showPasswords.new })
          }
          id="new-password"
        />

        <PasswordInput
          label="Confirm New Password"
          value={formData.confirmPassword}
          onChange={(e) =>
            setFormData({ ...formData, confirmPassword: e.target.value })
          }
          showPassword={showPasswords.confirm}
          onTogglePassword={() =>
            setShowPasswords({
              ...showPasswords,
              confirm: !showPasswords.confirm,
            })
          }
          id="confirm-password"
        />
        {/* <div className="flex items-center justify-between gap-3 mt-2">
          <label
            htmlFor="logoutAllDevices"
            className="text-sm sm:text-base text-gray-700 select-none cursor-pointer"
          >
            Log out from all other devices
          </label>
          <input
            type="checkbox"
            id="logoutAllDevices"
            checked={logoutAllDevices}
            onChange={() => setLogoutAllDevices(!logoutAllDevices)}
            className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500 mt-0.5 sm:mt-0 flex-shrink-0"
          />
        </div> */}
        <Toggle
          label="Log out from all other devices"
          checked={logoutAllDevices}
          onChange={() => setLogoutAllDevices(!logoutAllDevices)}
          size="md"
          width="full"
        />

        <div className="flex flex-col-reverse sm:flex-row gap-3 pt-4">
          <SecondaryButton onClick={handleClose} disabled={saving}>
            Cancel
          </SecondaryButton>
          <PrimaryButton
            onClick={handleSubmit}
            disabled={saving}
            loading={saving}
            icon={<Shield className="w-5 h-5" />}
            type="submit"
          >
            {saving ? "Changing" : "Change Password"}
          </PrimaryButton>
        </div>
      </FormContainer>
    </Modal>
  );
}

// Sessions Modal (Placeholder)
function SessionsModal({ isOpen, onClose }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Active Sessions">
      <div className="text-center py-8">
        <Smartphone className="w-12 h-12 sm:w-16 sm:h-16 text-gray-300 mx-auto mb-4" />
        <p className="text-sm sm:text-base text-gray-600">
          Session management coming soon
        </p>
      </div>
    </Modal>
  );
}

// Utility function
function getAccountAge(createdAt) {
  const now = new Date();
  const created = new Date(createdAt);
  const months = Math.floor((now - created) / (1000 * 60 * 60 * 24 * 30));

  if (months < 1) return "< 1 month";
  if (months === 1) return "1 month";
  if (months < 12) return `${months} months`;

  const years = Math.floor(months / 12);
  return years === 1 ? "1 year" : `${years} years`;
}
