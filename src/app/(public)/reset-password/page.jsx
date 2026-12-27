"use client";

import { Suspense, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useSearchParams, useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { Lock, ArrowLeft, CheckCircle2 } from "lucide-react";
import {
  AuthLayout,
  AuthCard,
  AuthHeader,
  PasswordInput,
  PrimaryButton,
  SecondaryButton,
  CardSection,
  IconWrapper,
  Alert,
} from "@/components/ui/components";
import LoadingPage from "@/app/loading";

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const token = searchParams.get("token");
  const email = searchParams.get("email");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [allowed, setAllowed] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!token || !email) {
      router.replace("/login");
    } else {
      setAllowed(true);
    }
  }, [token, email, router]);

  if (!allowed) {
    return <LoadingPage />;
  }

  const validateForm = () => {
    const newErrors = {};

    if (newPassword.length < 8) {
      newErrors.newPassword = "Password must be at least 8 characters";
    }

    if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Please fix the errors before submitting");
      return;
    }

    setLoading(true);
    try {
      const response = await apiFetch("/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.message || "Failed to reset password.");
        return;
      }

      toast.success("Password reset successful!");
      setConfirmPassword("");
      setNewPassword("");

      setTimeout(() => {
        router.push("/reset-password-successful?status=success");
      }, 100);
    } catch (error) {
      toast.error("Something went wrong. Please try again.");
      console.error("Reset password error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <AuthCard>
        <CardSection>
          <div className="flex justify-center mb-4">
            <IconWrapper color="purple" size="lg">
              <Lock className="w-8 h-8" />
            </IconWrapper>
          </div>

          <AuthHeader
            title="Reset Your Password"
            subtitle={
              <>
                Enter a new password for{" "}
                <span className="font-semibold text-purple-600">{email}</span>
              </>
            }
          />

          <form onSubmit={handleResetPassword} className="space-y-5">
            <PasswordInput
              label="New Password"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                setErrors({ ...errors, newPassword: "" });
              }}
              placeholder="Enter new password"
              required
              disabled={loading}
              showPassword={showPassword}
              onTogglePassword={() => setShowPassword(!showPassword)}
              id="newPassword"
              error={errors.newPassword}
            />

            <PasswordInput
              label="Confirm Password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setErrors({ ...errors, confirmPassword: "" });
              }}
              placeholder="Re-enter new password"
              required
              disabled={loading}
              showPassword={showConfirmPassword}
              onTogglePassword={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
              id="confirmPassword"
              error={errors.confirmPassword}
            />

            {newPassword && newPassword.length < 8 && (
              <Alert
                type="info"
                message="Password must be at least 8 characters long"
              />
            )}

            {newPassword &&
              confirmPassword &&
              newPassword !== confirmPassword && (
                <Alert type="error" message="Passwords do not match" />
              )}

            <PrimaryButton
              type="submit"
              loading={loading}
              disabled={loading}
              className="mt-6"
            >
              {loading ? "Resetting Password..." : "Reset Password"}
            </PrimaryButton>
          </form>

          <div className="mt-6">
            <SecondaryButton
              onClick={() => router.push("/login")}
              disabled={loading}
            >
              <div className="flex items-center justify-center gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back to Login
              </div>
            </SecondaryButton>
          </div>
        </CardSection>
      </AuthCard>
    </AuthLayout>
  );
}


export default function ResetPassword() {
  return (
    <Suspense fallback={<LoadingPage />}>
      <ResetPasswordContent />
    </Suspense>
  );
}
