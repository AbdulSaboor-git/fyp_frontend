import { apiFetch } from "@/lib/api";
import { logoutUser } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion as Motion } from "framer-motion";
import { toast } from "react-toastify";
import { ChevronRight, X, LogOut as LogOutIcon } from "lucide-react";

const {
  Modal,
  SecondaryButton,
  PrimaryButton,
  Toggle,
  PasswordInput,
  FormContainer,
  InputField,
} = require("@/components/ui/components");
const { Smartphone, Shield, Save, User, Image } = require("lucide-react");

// Info Card Component
export function InfoCard({ icon: Icon, label, value, highlight = false }) {
  return (
    <div
      className={`p-4 rounded-xl transition-all ${
        highlight
          ? "bg-gradient-to-br from-green-50 to-green-50 border border-green-200"
          : "bg-white border border-gray-100"
      }`}
    >
      <div className="flex items-center gap-2 mb-2">
        <Icon
          className={`w-4 h-4 flex-shrink-0 ${
            highlight ? "text-green-600" : "text-purple-600"
          }`}
        />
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

// Stat Card
export function StatCard({ label, value }) {
  return (
    <div className="text-center">
      <p className="text-2xl sm:text-3xl font-bold mb-1">{value}</p>
      <p className="text-xs sm:text-sm text-white/80">{label}</p>
    </div>
  );
}

// Quick Link Card
export function QuickLinkCard({
  icon: Icon,
  title,
  description,
  onClick,
  color = "from-purple-500 to-purple-600",
}) {
  return (
    <Motion.div
      whileHover={{ y: -4 }}
      onClick={onClick}
      className="cursor-pointer"
    >
      <div
        className={`bg-gradient-to-br ${color} rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition-all transform hover:scale-105 h-full flex flex-col justify-between`}
      >
        <div>
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mb-3 backdrop-blur-sm">
            <Icon className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold mb-2">{title}</h3>
          <p className="text-sm text-white/90">{description}</p>
        </div>
        <div className="flex items-center gap-2 text-white/80 mt-4 text-sm font-medium">
          View <ChevronRight className="w-4 h-4" />
        </div>
      </div>
    </Motion.div>
  );
}

export function InformationPanel({ icon: Icon, title, children }) {
  return (
    <Motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="bg-gradient-to-r from-purple-700/20 to-purple-500/20 rounded-2xl shadow-lg shadow-black/20 border border-purple-300/40 p-6 sm:p-8"
    >
      <div className="flex items-center gap-3 mb-6">
        <Icon className="w-6 h-6 text-purple-600" />
        <h3 className="text-lg sm:text-xl font-bold text-gray-900">{title}</h3>
      </div>
      {children}
    </Motion.div>
  );
}

// Edit Profile
export function EditProfileModal({ isOpen, onClose, user, setUser }) {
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
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-4 border-purple-100 object-cover"
                onError={(e) => {
                  e.target.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${formData.name}`;
                }}
              />
            </div>
          )}
        </div>

        <div className="flex flex-col-reverse sm:flex-row gap-3 pt-4">
          <SecondaryButton
            onClick={onClose}
            disabled={saving}
            hover={false}
            className="shadow-sm hover:shadow-md"
          >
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
export function ChangePasswordModal({ isOpen, onClose }) {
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

        <Toggle
          label="Log out from all other devices"
          checked={logoutAllDevices}
          onChange={() => setLogoutAllDevices(!logoutAllDevices)}
          size="md"
          width="full"
        />

        <div className="flex flex-col-reverse sm:flex-row gap-3 pt-4">
          <SecondaryButton
            onClick={handleClose}
            disabled={saving}
            hover={false}
            className="shadow-sm hover:shadow-md"
          >
            Cancel
          </SecondaryButton>
          <PrimaryButton
            onClick={handleSubmit}
            disabled={saving}
            loading={saving}
            className="min-w-fit"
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

// Enhanced Sessions Modal
export function SessionsModal({ isOpen, onClose, userId }) {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState(null);

  useEffect(() => {
    if (isOpen && userId) {
      fetchSessions();
    }
  }, [isOpen, userId]);

  const fetchSessions = async () => {
    setLoading(true);
    try {
      const response = await apiFetch(`/auth/sessions`);
      if (response.ok) {
        const data = await response.json();
        setSessions(data.sessions || []);
        setCurrentSessionId(data.currentSessionId);
      }
    } catch (error) {
      console.error("Failed to fetch sessions:", error);
      toast.error("Failed to load sessions");
    } finally {
      setLoading(false);
    }
  };

  const handleLogoutSession = async (sessionId) => {
    try {
      const response = await apiFetch(`/auth/sessions/${sessionId}/logout`, {
        method: "POST",
      });
      if (response.ok) {
        toast.success("Session logged out successfully");
        fetchSessions();
      } else {
        toast.error("Failed to logout session");
      }
    } catch (error) {
      toast.error("Failed to logout session");
    }
  };

  const handleLogoutAllOtherSessions = async () => {
    try {
      const response = await apiFetch(`/auth/sessions/logout-all-others`, {
        method: "POST",
      });
      if (response.ok) {
        toast.success("All other sessions logged out");
        fetchSessions();
      } else {
        toast.error("Failed to logout other sessions");
      }
    } catch (error) {
      toast.error("Failed to logout other sessions");
    }
  };

  const getDeviceIcon = (deviceType) => {
    const icons = {
      mobile: "📱",
      tablet: "📱",
      desktop: "🖥️",
    };
    return icons[deviceType] || "🖥️";
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Active Sessions">
      {loading ? (
        <div className="text-center py-8">
          <Smartphone className="w-12 h-12 text-gray-300 mx-auto mb-4 animate-pulse" />
          <p className="text-sm text-gray-600">Loading sessions...</p>
        </div>
      ) : sessions.length === 0 ? (
        <div className="text-center py-8">
          <Smartphone className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-sm text-gray-600">No active sessions</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {sessions.map((session) => (
              <Motion.div
                key={session.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 rounded-lg border transition-all ${
                  session.id === currentSessionId
                    ? "bg-gradient-to-r from-green-50 to-green-50 border-green-300"
                    : "bg-white border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xl">
                        {getDeviceIcon(session.deviceType)}
                      </span>
                      <h4 className="font-semibold text-gray-900 text-sm">
                        {session.browser || "Unknown Browser"}
                      </h4>
                      {session.id === currentSessionId && (
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                          Current
                        </span>
                      )}
                    </div>
                    <div className="space-y-1 text-xs text-gray-600">
                      <p>
                        <span className="font-medium">Device:</span>{" "}
                        {session.deviceType || "Unknown"} -{" "}
                        {session.os || "Unknown OS"}
                      </p>
                      {session.location && (
                        <p>
                          <span className="font-medium">Location:</span>{" "}
                          {session.location}
                        </p>
                      )}
                      {session.ipAddress && (
                        <p>
                          <span className="font-medium">IP:</span>{" "}
                          {session.ipAddress}
                        </p>
                      )}
                      <p>
                        <span className="font-medium">Last Activity:</span>{" "}
                        {new Date(session.lastActivityAt).toLocaleString()}
                      </p>
                      <p>
                        <span className="font-medium">Created:</span>{" "}
                        {new Date(session.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  {session.id !== currentSessionId && (
                    <button
                      onClick={() => handleLogoutSession(session.id)}
                      className="text-red-600 hover:text-red-700 p-2 hover:bg-red-50 rounded-lg transition"
                      title="Logout this session"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </Motion.div>
            ))}
          </div>

          {sessions.filter((s) => s.id !== currentSessionId).length > 0 && (
            <div className="pt-4 border-t flex flex-col-reverse sm:flex-row gap-3">
              <SecondaryButton
                onClick={onClose}
                hover={false}
                className="shadow-sm hover:shadow-md"
              >
                Close
              </SecondaryButton>
              <PrimaryButton
                onClick={handleLogoutAllOtherSessions}
                icon={<LogOutIcon className="w-4 h-4" />}
                className="bg-red-600 hover:bg-red-700"
              >
                Logout All Other Sessions
              </PrimaryButton>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}

// Utility function
export function getAccountAge(createdAt) {
  const now = new Date();
  const created = new Date(createdAt);
  const months = Math.floor((now - created) / (1000 * 60 * 60 * 24 * 30));

  if (months < 1) return "< 1 month";
  if (months === 1) return "1 month";
  if (months < 12) return `${months} months`;

  const years = Math.floor(months / 12);
  return years === 1 ? "1 year" : `${years} years`;
}
