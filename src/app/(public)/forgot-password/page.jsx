"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/api";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { Mail, KeyRound, ArrowLeft } from "lucide-react";
import {
  AuthLayout,
  AuthCard,
  AuthHeader,
  InputField,
  PrimaryButton,
  SecondaryButton,
  CardSection,
  IconWrapper,
  Alert,
} from "@/components/ui/components";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [emailSent, setEmailSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleForgotPassword = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      toast.warning("Please enter your email address.");
      return;
    }

    setLoading(true);
    try {
      const response = await apiFetch("/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      const data = await response.json();

      if (!response.ok) {
        if (response.status === 404) {
          toast.error("Email not registered. Please check and try again.");
        } else {
          toast.error(data.message || "Failed to send reset link.");
        }
        return;
      }

      toast.success("Password reset link sent to your email!");
      setEmail("");
      setEmailSent(true);
    } catch {
      toast.error("Unable to connect to the server. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <AuthCard>
        <CardSection className="text-center">
          <div className="flex justify-center mb-4">
            <IconWrapper color="purple" size="lg">
              <KeyRound className="w-8 h-8" />
            </IconWrapper>
          </div>

          <AuthHeader
            title="Reset Your Password"
            subtitle="Enter your registered email address and we'll send you a secure link to reset your password."
          />

          {emailSent ? (
            <div className="space-y-6">
              <Alert
                type="success"
                message="Password reset link has been sent to your email. Please check your inbox."
                icon={<Mail className="w-5 h-5" />}
              />

              <div className="text-sm text-gray-600">
                <p className="mb-2">Didn't receive the email?</p>
                <p>Check your spam folder or try again.</p>
              </div>

              <SecondaryButton onClick={() => setEmailSent(false)}>
                Send Another Link
              </SecondaryButton>
            </div>
          ) : (
            <form onSubmit={handleForgotPassword} className="space-y-5">
              <InputField
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value.trim())}
                placeholder="you@example.com"
                required
                disabled={loading}
                autoComplete="email"
                id="email"
                icon={<Mail className="w-5 h-5" />}
              />

              <PrimaryButton type="submit" loading={loading} disabled={loading}>
                {loading ? "Sending..." : "Send Reset Link"}
              </PrimaryButton>
            </form>
          )}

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
