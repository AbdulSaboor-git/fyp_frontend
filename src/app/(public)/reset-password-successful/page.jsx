"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogIn } from "lucide-react";
import {
  AuthLayout,
  AuthCard,
  AuthHeader,
  SecondaryButton,
  CardSection,
  SuccessCheck,
  Alert,
  PrimaryButton,
} from "@/components/ui/components";
import LoadingPage from "@/app/loading";

export default function ResetPasswordSuccessful() {
  const router = useRouter();
  const [isAllowed, setIsAllowed] = useState(false);
  const [countdown, setCountdown] = useState(6);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const status = params.get("status");

    if (status !== "success") {
      // Direct visit -> redirect immediately
      router.replace("/");
      return;
    }

    setIsAllowed(true);

    // Countdown timer
    const countdownInterval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(countdownInterval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Redirect timer
    const redirectTimer = setTimeout(() => {
      router.replace("/login");
    }, 6000);

    return () => {
      clearInterval(countdownInterval);
      clearTimeout(redirectTimer);
    };
  }, [router]);

  if (!isAllowed) {
    return <LoadingPage />;
  }

  return (
    <AuthLayout>
      <AuthCard>
        <CardSection>
          <div className="flex justify-center mb-6">
            <SuccessCheck size={96} />
          </div>

          <AuthHeader
            title="Password Reset Successful! 🔐"
            subtitle="Your password has been successfully updated. You can now log in with your new password."
          />

          <Alert
            type="success"
            message="Your account is secure. You'll be redirected to login shortly."
          />

          <div className="mt-6">
            <PrimaryButton onClick={() => router.replace("/login")}>
              <div className="flex items-center justify-center gap-2">
                <LogIn className="w-5 h-5" />
                Go to Login
              </div>
            </PrimaryButton>
          </div>

          <p className="text-xs text-gray-500 text-center mt-4">
            Redirecting automatically in {countdown} second
            {countdown !== 1 ? "s" : ""}...
          </p>
        </CardSection>
      </AuthCard>
    </AuthLayout>
  );
}
