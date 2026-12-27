import { apiFetch } from "@/lib/api";
import { logoutUser } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion as Motion } from "framer-motion";
import { toast } from "react-toastify";
import { ChevronRight, X, LogOut as LogOutIcon, Monitor } from "lucide-react";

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
      className={`p-3.5 sm:p-4 rounded-xl transition-all min-w-0 ${
        highlight
          ? "bg-emerald-50/70 border border-emerald-200"
          : "bg-gray-50/70 border border-gray-200/80"
      }`}
    >
      <div className="flex items-center gap-2 mb-1.5">
        <Icon
          className={`w-4 h-4 flex-shrink-0 ${
            highlight ? "text-emerald-600" : "text-purple-600"
          }`}
        />
        <span className="text-xs sm:text-sm text-gray-600 font-medium truncate">
          {label}
        </span>
      </div>
      <p className="text-sm sm:text-base text-gray-900 font-semibold break-all sm:break-words">
        {value}
      </p>
    </div>
  );
}

// Stat Card — light high-contrast tile
export function StatCard({ label, value }) {
  return (
    <div className="bg-gray-50 border border-gray-200/80 rounded-xl p-3.5 sm:p-4 text-center min-w-0">
      <p className="text-lg sm:text-2xl font-extrabold text-gray-900 mb-1 break-words leading-tight">
        {value}
      </p>
      <p className="text-xs font-medium text-gray-600">{label}</p>
    </div>
  );
}

// Quick Link Card — clean light card with gradient icon badge
export function QuickLinkCard({
  icon: Icon,
  title,
  description,
  onClick,
  color = "from-purple-500 to-purple-600",
}) {
  return (
    <Motion.button
      type="button"
      whileHover={{ y: -2 }}
      onClick={onClick}
      className="group w-full text-left cursor-pointer min-w-0"
    >
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-200 hover:border-purple-300 shadow-xs hover:shadow-md transition-all h-full flex flex-col justify-between min-w-0">
        <div className="min-w-0">
          <div
            className={`w-11 h-11 bg-gradient-to-br ${color} text-white rounded-xl flex items-center justify-center mb-3 shadow-xs`}
          >
            <Icon className="w-5 h-5" />
          </div>
          <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-1 break-words">
            {title}
          </h3>
          <p className="text-xs sm:text-sm text-gray-600 leading-relaxed break-words">
            {description}
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-purple-700 group-hover:text-purple-800 mt-4 text-sm font-semibold">
          View{" "}
          <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
        </div>
      </div>
    </Motion.button>
  );
}

export function InformationPanel({ icon: Icon, title, children }) {
  return (
    <Motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="bg-white rounded-2xl shadow-xs border border-gray-200 p-4 sm:p-6 lg:p-8 min-w-0 overflow-hidden"
    >
      <div className="flex items-center gap-2.5 sm:gap-3 mb-5 sm:mb-6">
        <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-purple-600 shrink-0" />
        <h3 className="text-base sm:text-xl font-bold text-gray-900 truncate">
          {title}
        </h3>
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

// ─── helpers ────────────────────────────────────────────────────────────────

function getDeviceIcon(deviceType) {
  if (deviceType === "mobile" || deviceType === "tablet")
    return <Smartphone className="w-5 h-5" />;
  return <Monitor className="w-5 h-5" />;
}

function formatRelativeTime(dateStr) {
  if (!dateStr) return "Unknown";
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

// ─── SessionsModal ──────────────────────────────────────────────────────────

export function SessionsModal({ isOpen, onClose, userId }) {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [revokingId, setRevokingId] = useState(null);
  const [revokingAll, setRevokingAll] = useState(false);
  const [confirmRevokeAll, setConfirmRevokeAll] = useState(false);

  useEffect(() => {
    if (isOpen && userId) {
      fetchSessions();
    }
    // Reset confirmation state whenever modal opens/closes
    if (!isOpen) setConfirmRevokeAll(false);
  }, [isOpen, userId]);

  const fetchSessions = async () => {
    setLoading(true);
    try {
      const response = await apiFetch("/auth/sessions");
      if (response.ok) {
        const data = await response.json();
        setSessions(data.sessions || []);
        setCurrentSessionId(data.currentSessionId);
      } else {
        toast.error("Failed to load sessions");
      }
    } catch {
      toast.error("Failed to load sessions");
    } finally {
      setLoading(false);
    }
  };

  const handleRevokeSession = async (sessionId) => {
    setRevokingId(sessionId);
    try {
      const res = await apiFetch(`/auth/sessions/${sessionId}/logout`, {
        method: "POST",
      });
      if (res.ok) {
        toast.success("Session revoked");
        setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      } else {
        const data = await res.json();
        toast.error(data.message || "Failed to revoke session");
      }
    } catch {
      toast.error("Failed to revoke session");
    } finally {
      setRevokingId(null);
    }
  };

  const handleRevokeAllOthers = async () => {
    setRevokingAll(true);
    try {
      const res = await apiFetch("/auth/sessions/logout-all-others", {
        method: "POST",
      });
      if (res.ok) {
        const data = await res.json();
        toast.success(data.message || "All other sessions revoked");
        setSessions((prev) => prev.filter((s) => s.id === currentSessionId));
      } else {
        const data = await res.json();
        toast.error(data.message || "Failed to revoke sessions");
      }
    } catch {
      toast.error("Failed to revoke sessions");
    } finally {
      setRevokingAll(false);
      setConfirmRevokeAll(false);
    }
  };

  const otherSessions = sessions.filter((s) => s.id !== currentSessionId);
  const currentSession = sessions.find((s) => s.id === currentSessionId);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Active Sessions"
      subtitle={
        <span className="text-sm text-gray-500">
          {sessions.length} active session{sessions.length !== 1 ? "s" : ""} •{" "}
          Devices currently signed in to your account
        </span>
      }
    >
      {/* ── Loading ── */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-12 gap-3">
          <Smartphone className="w-10 h-10 text-purple-300 animate-pulse" />
          <p className="text-sm text-gray-500">Loading sessions…</p>
        </div>
      ) : sessions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 gap-3">
          <Shield className="w-10 h-10 text-gray-300" />
          <p className="text-sm text-gray-500">No active sessions found</p>
        </div>
      ) : (
        <div className="space-y-5">
          {/* ── Current session (always first) ── */}
          {currentSession && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2 px-1">
                This device
              </p>
              <SessionCard
                session={currentSession}
                isCurrent
                getDeviceIcon={getDeviceIcon}
                formatRelativeTime={formatRelativeTime}
              />
            </div>
          )}

          {/* ── Other sessions ── */}
          {otherSessions.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2 px-1">
                Other devices ({otherSessions.length})
              </p>
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1 scrollbar-hidden">
                {otherSessions.map((session) => (
                  <SessionCard
                    key={session.id}
                    session={session}
                    isCurrent={false}
                    isRevoking={revokingId === session.id}
                    onRevoke={() => handleRevokeSession(session.id)}
                    getDeviceIcon={getDeviceIcon}
                    formatRelativeTime={formatRelativeTime}
                  />
                ))}
              </div>
            </div>
          )}

          {/* ── Revoke-all confirmation / action ── */}
          {otherSessions.length > 0 && (
            <div className="pt-4 border-t border-gray-200">
              {confirmRevokeAll ? (
                <Motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-red-50 border border-red-200 rounded-xl p-4 space-y-3"
                >
                  <div className="flex items-start gap-3">
                    <Shield className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-red-700">
                        Sign out {otherSessions.length} other device
                        {otherSessions.length !== 1 ? "s" : ""}?
                      </p>
                      <p className="text-xs text-red-600 mt-0.5">
                        Those sessions will be immediately revoked. You will
                        stay signed in on this device.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setConfirmRevokeAll(false)}
                      className="flex-1 py-2 px-3 rounded-lg text-sm font-medium text-gray-600 bg-white border border-gray-300 hover:bg-gray-50 transition"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleRevokeAllOthers}
                      disabled={revokingAll}
                      className="flex-1 py-2 px-3 rounded-lg text-sm font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 transition flex items-center justify-center gap-2"
                    >
                      {revokingAll ? (
                        <>
                          <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                          Revoking…
                        </>
                      ) : (
                        <>
                          <LogOutIcon className="w-3.5 h-3.5" />
                          Confirm
                        </>
                      )}
                    </button>
                  </div>
                </Motion.div>
              ) : (
                <div className="flex flex-col-reverse sm:flex-row gap-2">
                  <SecondaryButton onClick={onClose} hover={false}>
                    Close
                  </SecondaryButton>
                  <PrimaryButton
                    onClick={() => setConfirmRevokeAll(true)}
                    icon={<LogOutIcon className="w-4 h-4" />}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    Sign Out All Other Devices
                  </PrimaryButton>
                </div>
              )}
            </div>
          )}

          {/* ── No other sessions footer ── */}
          {otherSessions.length === 0 && (
            <div className="pt-4 border-t border-gray-200 flex justify-end">
              <SecondaryButton onClick={onClose} hover={false}>
                Close
              </SecondaryButton>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}

// ─── SessionCard ────────────────────────────────────────────────────────────

function SessionCard({
  session,
  isCurrent,
  isRevoking,
  onRevoke,
  getDeviceIcon,
  formatRelativeTime,
}) {
  const loginMethodLabel = {
    local: "Email & Password",
    google: "Google",
  };

  return (
    <Motion.div
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -10 }}
      className={`rounded-xl border p-4 transition-all ${
        isCurrent
          ? "bg-emerald-50/60 border-emerald-200"
          : "bg-white border-gray-200 hover:border-purple-200"
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Device icon */}
        <div
          className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${
            isCurrent
              ? "bg-green-100 text-green-600"
              : "bg-purple-100 text-purple-600"
          }`}
        >
          {getDeviceIcon(session.deviceType)}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-gray-900 truncate">
              {session.browser || "Unknown Browser"}
            </span>
            {isCurrent ? (
              <span className="text-xs bg-green-600 text-white px-2 py-0.5 rounded-full font-medium">
                Current
              </span>
            ) : (
              <button
                onClick={onRevoke}
                disabled={isRevoking}
                className="text-xs bg-red-500 text-white px-2 py-0.5 rounded-full font-medium hover:bg-red-600 transition flex items-center justify-center disabled:opacity-60"
                title="Sign out this session"
              >
                {isRevoking ? (
                  <span className="animate-pulse">Revoking…</span>
                ) : (
                  <span>Revoke</span>
                )}
              </button>
            )}
          </div>

          <div className="mt-1.5 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-0.5">
            <SessionMeta
              label="OS"
              value={`${session.deviceType || "Unknown"} · ${session.os || "Unknown OS"}`}
            />
            {session.location && (
              <SessionMeta label="Location" value={session.location} />
            )}
            {session.ipAddress && (
              <SessionMeta label="IP" value={session.ipAddress} />
            )}
            {session.loginMethod && (
              <SessionMeta
                label="Signed in via"
                value={
                  loginMethodLabel[session.loginMethod] || session.loginMethod
                }
              />
            )}
            <SessionMeta
              label="Last activity"
              value={formatRelativeTime(session.lastActivityAt)}
            />
            <SessionMeta
              label="Signed in"
              value={formatRelativeTime(session.createdAt)}
            />
          </div>
        </div>
      </div>
    </Motion.div>
  );
}

function SessionMeta({ label, value }) {
  return (
    <p className="text-xs text-gray-500">
      <span className="font-medium text-gray-700">{label}:</span> {value}
    </p>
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
