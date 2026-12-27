"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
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

function VerifiedEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const verified = searchParams.get("verified");
  const [countdown, setCountdown] = useState(6);

  useEffect(() => {
    // Redirect instantly if accessed manually (without verified param)
    if (!verified) {
      router.replace("/");
      return;
    }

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

    // Redirect to login after 6 seconds if verified
    const redirectTimer = setTimeout(() => {
      router.replace("/login");
    }, 6000);

    return () => {
      clearInterval(countdownInterval);
      clearTimeout(redirectTimer);
    };
  }, [router, verified]);

  // Hide content if not verified yet to prevent flicker
  if (!verified) return <LoadingPage />;

  return (
    <AuthLayout>
      <AuthCard>
        <CardSection>
          <div className="flex justify-center mb-6">
            <SuccessCheck size={96} />
          </div>

          <AuthHeader
            title="Email Verified Successfully"
            subtitle="Your email has been successfully verified. You can now access all features of Resume AI."
          />

          <Alert
            type="success"
            message="You're all set! You'll be redirected to the login page shortly."
          />

          <div className="mt-6">
            <PrimaryButton onClick={() => router.push("/login")}>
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


export default function VerifiedEmail() {
  return (
    <Suspense fallback={<LoadingPage />}>
      <VerifiedEmailContent />
    </Suspense>
  );
}
