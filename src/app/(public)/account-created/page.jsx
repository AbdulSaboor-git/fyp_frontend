"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LogIn, Mail } from "lucide-react";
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
import BrandLogo from "@/components/ui/logo";

function AccountCreatedContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const success = searchParams.get("success");

  // Redirect if success query is missing
  useEffect(() => {
    if (success !== "true") {
      router.replace("/login");
    }
  }, [success, router]);

  if (success !== "true") return <LoadingPage />;

  return (
    <AuthLayout>
      <AuthCard>
        <CardSection>
          <div className="flex justify-center mb-6">
            <SuccessCheck size={96} />
          </div>

          <AuthHeader
            title="Account Created Successfully"
            subtitle={
              <div className="">
                <div className="flex items-center justify-center gap-2">
                  Welcome to{" "}
                  <BrandLogo size="xs" titleOnly={true} showSubtitle={false} />
                </div>
                You're one step away from optimizing your career.
              </div>
            }
          />

          <div className="space-y-4 mb-6">
            <Alert
              type="info"
              message="A verification email has been sent to your inbox. Please click the link to activate your account."
              icon={<Mail className="w-5 h-5" />}
            />

            <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-4">
              <p className="text-sm text-yellow-800 font-medium mb-1">
                📬 Didn't receive the email?
              </p>
              <p className="text-xs text-yellow-700">
                Check your spam or promotions folder. You can also resend the
                verification email from the login page.
              </p>
            </div>
          </div>

          <PrimaryButton onClick={() => router.push("/login")}>
            <div className="flex items-center justify-center gap-2">
              <LogIn className="w-5 h-5" />
              Go to Login
            </div>
          </PrimaryButton>

          <div className="mt-6 text-center">
            <p className="text-xs text-gray-500">
              Once verified, you'll have access to all Resume AI features
            </p>
          </div>
        </CardSection>
      </AuthCard>
    </AuthLayout>
  );
}


export default function AccountCreated() {
  return (
    <Suspense fallback={<LoadingPage />}>
      <AccountCreatedContent />
    </Suspense>
  );
}
