import { apiFetch } from "@/lib/api";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion as Motion } from "framer-motion";
import { toast } from "react-toastify";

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
export function InfoCard({ icon: Icon, label, value }) {
  return (
    <div className="p-3 sm:p-4 bg-white rounded-xl">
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

// Stat Card
export function StatCard({ label, value }) {
  return (
    <div className="text-center">
      <p className="text-2xl sm:text-3xl font-bold mb-1">{value}</p>
      <p className="text-xs sm:text-sm text-white/80">{label}</p>
    </div>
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
        <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-purple-600" />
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
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-4 border-purple-100"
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

// Sessions Modal (Placeholder)
export function SessionsModal({ isOpen, onClose }) {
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
