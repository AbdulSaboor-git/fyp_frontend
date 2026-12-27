"use client";

import { Suspense, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useRouter, useSearchParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { MailCheck, RefreshCcw, ArrowLeft, Mail } from "lucide-react";
import {
  AuthLayout,
  AuthCard,
  AuthHeader,
  PrimaryButton,
  SecondaryButton,
  CardSection,
  IconWrapper,
  Alert,
} from "@/components/ui/components";
import LoadingPage from "@/app/loading";

function VerifyEmailContent() {
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [allowed, setAllowed] = useState(false);

  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const emailParam = searchParams.get("email");
    const tokenParam = searchParams.get("token");

    if (!emailParam && !tokenParam) {
      router.replace("/login");
      return;
    }

    setEmail(emailParam || "");
    setToken(tokenParam || "");
    setAllowed(true);
  }, [searchParams, router]);

  if (!allowed) {
    return <LoadingPage />;
  }

  const handleVerify = async () => {
    if (!token || !email) {
      toast.error("Invalid verification link!");
      return;
    }

    setLoading(true);
    try {
      const response = await apiFetch("/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, email }),
      });
      const data = await response.json();

      if (!response.ok) {
        toast.error(
          data.message || "Email verification failed. Please try again.",
        );
        return;
      }

      toast.success("Email verified successfully!");
      setTimeout(() => {
        router.push("/verified-email?verified=true");
      }, 100);
    } catch (error) {
      toast.error("Something went wrong. Please try again.");
      console.error("Email verification error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!email) {
      toast.error("Missing email address.");
      return;
    }

    setResending(true);
    try {
      const res = await apiFetch("/auth/resend-verification", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (res.ok) {
        toast.success("Verification email sent!");
      } else {
        toast.error(data.message || "Failed to send email");
      }
    } catch (error) {
      toast.error("Error connecting to server");
      console.error("Resend verification error:", error);
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthLayout>
      <AuthCard>
        <CardSection>
          <div className="flex justify-center mb-4">
            <IconWrapper color="purple" size="lg">
              <MailCheck className="w-8 h-8" />
            </IconWrapper>
          </div>

          <AuthHeader
            title="Verify Your Email"
            subtitle={
              email && !token
                ? "We'll send you a verification link to activate your account."
                : "Click the button below to verify your email address and activate your account."
            }
          />

          {email && (
            <div className="mb-6">
              <Alert
                type="info"
                message={
                  <>
                    Verification email will be sent to{" "}
                    <span className="font-semibold">{email}</span>
                  </>
                }
                icon={<Mail className="w-5 h-5" />}
              />
            </div>
          )}

          <div className="space-y-3">
            {/* Send/Resend Verification */}
            {email && (
              <PrimaryButton
                onClick={token ? handleVerify : handleResendVerification}
                loading={token ? loading : resending}
                disabled={loading || resending}
              >
                {token
                  ? loading
                    ? "Verifying..."
                    : "Verify Email"
                  : resending
                    ? "Sending..."
                    : "Send Verification Email"}
              </PrimaryButton>
            )}

            {/* Resend if token exists */}
            {token && email && (
              <SecondaryButton
                onClick={handleResendVerification}
                disabled={resending || loading}
                className="bg-yellow-50 border-yellow-300 text-yellow-700 hover:bg-yellow-100"
              >
                <div className="flex items-center justify-center gap-2">
                  <RefreshCcw
                    className={`w-5 h-5 ${resending ? "animate-spin" : ""}`}
                  />
                  {resending ? "Resending..." : "Resend Verification Email"}
                </div>
              </SecondaryButton>
            )}

            {/* Back to Login */}
            <SecondaryButton
              onClick={() => router.push("/login")}
              disabled={loading || resending}
            >
              <div className="flex items-center justify-center gap-2">
                <ArrowLeft className="w-4 h-4" />
                Return to Login
              </div>
            </SecondaryButton>
          </div>

          <div className="mt-6 text-center text-sm text-gray-600">
            <p>
              Make sure to check your spam folder if you don't receive the email
              within a few minutes.
            </p>
          </div>
        </CardSection>
      </AuthCard>
    </AuthLayout>
  );
}


export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<LoadingPage />}>
      <VerifyEmailContent />
    </Suspense>
  );
}
