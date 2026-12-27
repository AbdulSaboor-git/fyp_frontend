"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { toast } from "react-toastify";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Mail,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCcw,
  LogIn,
  ArrowLeft,
} from "lucide-react";
import { apiFetch, extractErrorMessage } from "@/lib/api";
import {
  AuthLayout,
  AuthCard,
  PrimaryButton,
  CardSection,
  Alert,
} from "@/components/ui/components";
import LoadingPage from "@/app/loading";

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const emailParam = (searchParams.get("email") || "").trim();
  const tokenParam = (searchParams.get("token") || "").trim();

  // status: "verifying" | "verified" | "error" | "pending"
  const [status, setStatus] = useState(
    tokenParam && emailParam ? "verifying" : "pending",
  );
  const [errorMsg, setErrorMsg] = useState("");
  const [alreadyVerified, setAlreadyVerified] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [redirectIn, setRedirectIn] = useState(3);

  const hasVerifiedRef = useRef(false);

  // Redirect away if neither email nor token is present
  useEffect(() => {
    if (!emailParam && !tokenParam) {
      router.replace("/login");
    }
  }, [emailParam, tokenParam, router]);

  // Auto-verify immediately when arriving from the email link (?token=...&email=...)
  useEffect(() => {
    if (!tokenParam || !emailParam || hasVerifiedRef.current) return;
    hasVerifiedRef.current = true;

    let cancelled = false;

    const verify = async () => {
      setStatus("verifying");
      setErrorMsg("");
      try {
        const res = await apiFetch("/auth/verify-email", {
          method: "POST",
          body: JSON.stringify({ token: tokenParam, email: emailParam }),
        });

        if (cancelled) return;

        if (!res.ok) {
          const msg = await extractErrorMessage(
            res,
            "This verification link is invalid or has expired.",
          );
          setErrorMsg(msg);
          setStatus("error");
          return;
        }

        const data = await res.json().catch(() => ({}));
        setAlreadyVerified(Boolean(data?.alreadyVerified));
        setStatus("verified");
        toast.success(
          data?.alreadyVerified
            ? "Your email is already verified!"
            : "Email verified successfully!",
        );
      } catch {
        if (cancelled) return;
        setErrorMsg(
          "Could not connect to the server to verify your email. Please try again.",
        );
        setStatus("error");
      }
    };

    verify();
    return () => {
      cancelled = true;
    };
  }, [tokenParam, emailParam]);

  // Auto-redirect to login after successful verification
  useEffect(() => {
    if (status !== "verified") return;

    const interval = setInterval(() => {
      setRedirectIn((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    const timer = setTimeout(() => {
      router.replace("/login");
    }, 3000);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [status, router]);

  // Resend cooldown timer
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  if (!emailParam && !tokenParam) {
    return <LoadingPage />;
  }

  const handleResend = async () => {
    if (!emailParam || resending || cooldown > 0) return;

    setResending(true);
    try {
      const res = await apiFetch("/auth/resend-verification", {
        method: "POST",
        body: JSON.stringify({ email: emailParam }),
      });

      if (!res.ok) {
        const msg = await extractErrorMessage(
          res,
          "Could not resend verification email. Please try again.",
        );
        toast.error(msg);
        return;
      }

      toast.success("A new verification link has been sent to your inbox.");
      setCooldown(60);
      if (status === "error") {
        setStatus("pending");
        setErrorMsg("");
      }
    } catch {
      toast.error("Could not connect to the server. Please try again.");
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthLayout>
      <AuthCard>
        <CardSection className="text-center">
          {/* 1. AUTO-VERIFYING STATE */}
          {status === "verifying" && (
            <div className="py-4 space-y-4">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-purple-50 border border-purple-100 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
              </div>
              <div className="space-y-1.5">
                <h1 className="text-2xl font-extrabold text-gray-900">
                  Verifying your email…
                </h1>
                <p className="text-sm text-gray-500">
                  Confirming{" "}
                  <span className="font-semibold text-gray-700 break-all">
                    {emailParam}
                  </span>
                  . This only takes a moment.
                </p>
              </div>
            </div>
          )}

          {/* 2. VERIFIED SUCCESS STATE */}
          {status === "verified" && (
            <div className="py-2 space-y-5">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center">
                <CheckCircle2 className="w-9 h-9 text-emerald-600" />
              </div>

              <div className="space-y-1.5">
                <h1 className="text-2xl font-extrabold text-gray-900">
                  {alreadyVerified ? "Already Verified" : "Email Verified!"}
                </h1>
                <p className="text-sm text-gray-600">
                  {alreadyVerified
                    ? "Your email address is already verified. You can sign in to your account."
                    : "Your account is now active and ready to use."}
                </p>
              </div>

              <PrimaryButton onClick={() => router.replace("/login")}>
                <span className="flex items-center justify-center gap-2">
                  <LogIn className="w-4 h-4" />
                  Continue to Login
                </span>
              </PrimaryButton>

              <p className="text-xs text-gray-500">
                Redirecting automatically in {redirectIn}s…
              </p>
            </div>
          )}

          {/* 3. ERROR / EXPIRED LINK STATE */}
          {status === "error" && (
            <div className="py-2 space-y-5">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center">
                <AlertCircle className="w-9 h-9 text-red-600" />
              </div>

              <div className="space-y-1.5">
                <h1 className="text-2xl font-extrabold text-gray-900">
                  Verification Failed
                </h1>
                <p className="text-sm text-gray-600">
                  {errorMsg ||
                    "This verification link is invalid or has expired."}
                </p>
              </div>

              {emailParam && (
                <Alert
                  type="info"
                  message={
                    <span>
                      We can send a fresh link to{" "}
                      <span className="font-semibold break-all">
                        {emailParam}
                      </span>
                      .
                    </span>
                  }
                />
              )}

              <div className="space-y-3 pt-1">
                {emailParam && (
                  <PrimaryButton
                    onClick={handleResend}
                    loading={resending}
                    disabled={resending || cooldown > 0}
                  >
                    <span className="flex items-center justify-center gap-2">
                      <RefreshCcw
                        className={`w-4 h-4 ${resending ? "animate-spin" : ""}`}
                      />
                      {resending
                        ? "Sending..."
                        : cooldown > 0
                          ? `Resend available in ${cooldown}s`
                          : "Send New Verification Link"}
                    </span>
                  </PrimaryButton>
                )}

                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-1.5 text-sm font-medium text-gray-600 hover:text-purple-700 transition-colors pt-1"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Login
                </Link>
              </div>
            </div>
          )}

          {/* 4. PENDING STATE (arrived right after signup, no token yet) */}
          {status === "pending" && (
            <div className="py-2 space-y-5">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-purple-50 border border-purple-100 flex items-center justify-center">
                <Mail className="w-8 h-8 text-purple-600" />
              </div>

              <div className="space-y-2">
                <h1 className="text-2xl font-extrabold text-gray-900">
                  Check Your Inbox
                </h1>
                <p className="text-sm text-gray-600 leading-relaxed">
                  We sent a verification link to{" "}
                  <span className="font-semibold text-gray-900 break-all">
                    {emailParam}
                  </span>
                  . Click the link in that email to activate your account.
                </p>
              </div>

              <div className="space-y-3 pt-1">
                <PrimaryButton
                  onClick={handleResend}
                  loading={resending}
                  disabled={resending || cooldown > 0}
                >
                  <span className="flex items-center justify-center gap-2">
                    <RefreshCcw
                      className={`w-4 h-4 ${resending ? "animate-spin" : ""}`}
                    />
                    {resending
                      ? "Sending..."
                      : cooldown > 0
                        ? `Resend again in ${cooldown}s`
                        : "Resend Verification Email"}
                  </span>
                </PrimaryButton>

                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-1.5 text-sm font-medium text-gray-600 hover:text-purple-700 transition-colors pt-1"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Login
                </Link>
              </div>

              <p className="text-xs text-gray-500 pt-1">
                Didn&apos;t see it? Check your spam or promotions folder.
              </p>
            </div>
          )}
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
