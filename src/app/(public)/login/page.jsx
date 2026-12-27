"use client";

import { Suspense, useState, useEffect, useRef, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { apiFetch, extractErrorMessage } from "@/lib/api";
import { toast } from "react-toastify";
import { Mail, Lock, AlertCircle } from "lucide-react";
import {
  AuthLayout,
  AuthCard,
  AuthHeader,
  InputField,
  PasswordInput,
  PrimaryButton,
  SecondaryButton,
  Divider,
  LinkText,
  GoogleSignInButton,
  Alert,
  CardSection,
  FormContainer,
} from "@/components/ui/components";
import { useAuth } from "@/context/AuthProvider";
import { getUserProfile } from "@/lib/auth";
import { getReturnUrl, clearReturnUrl } from "@/lib/redirect";
import LoadingPage from "@/app/loading";

function LoginContent() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [verifyEmail, setVerifyEmail] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleReady, setGoogleReady] = useState(false);

  const { user, setUser } = useAuth();
  const googleButtonRef = useRef(null);
  const router = useRouter();
  const searchParams = useSearchParams();

  const returnUrl = getReturnUrl(searchParams, "/tools");

  // Redirect already-logged-in users back to their last page
  useEffect(() => {
    if (user) {
      clearReturnUrl();
      router.replace(returnUrl);
    }
  }, [user, router, returnUrl]);

  const completeLogin = useCallback(
    async (data) => {
      localStorage.setItem("resumeai-accessToken", data.accessToken);
      localStorage.setItem("resumeai-refreshToken", data.refreshToken);

      const profile = await getUserProfile();
      if (profile) {
        setUser(profile);
      }

      const target = getReturnUrl(searchParams, "/tools");
      clearReturnUrl();
      router.replace(target);
    },
    [setUser, searchParams, router],
  );

  // Detect Google GSI script cleanly with bounded timeout (10s max)
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.google?.accounts?.id) {
      setGoogleReady(true);
      return;
    }

    let elapsed = 0;
    const interval = setInterval(() => {
      elapsed += 150;
      if (window.google?.accounts?.id) {
        setGoogleReady(true);
        clearInterval(interval);
      } else if (elapsed >= 10_000) {
        clearInterval(interval);
      }
    }, 150);

    return () => clearInterval(interval);
  }, []);

  const handleGoogleResponse = useCallback(
    async (response) => {
      setErrorMsg("");
      setVerifyEmail(false);
      try {
        setLoading(true);
        const res = await apiFetch("/auth/google-login", {
          method: "POST",
          body: JSON.stringify({
            credential: (response?.credential || "").trim(),
          }),
        });

        if (!res.ok) {
          const msg = await extractErrorMessage(res, "Google sign-in failed. Please try again.");
          setErrorMsg(msg);
          toast.error(msg);
          return;
        }

        const data = await res.json();
        if (!data.accessToken || !data.refreshToken) {
          const msg = "Unexpected sign-in response. Please try again.";
          setErrorMsg(msg);
          toast.error(msg);
          return;
        }

        toast.success("Welcome back!");
        await completeLogin(data);
      } catch {
        const msg = "Unable to connect to the server. Please check your connection.";
        setErrorMsg(msg);
        toast.error(msg);
      } finally {
        setLoading(false);
      }
    },
    [completeLogin],
  );

  useEffect(() => {
    if (!googleReady || !googleButtonRef.current) return;
    if (googleButtonRef.current.childNodes.length > 0) return;

    try {
      window.google.accounts.id.initialize({
        client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
        callback: handleGoogleResponse,
      });

      window.google.accounts.id.renderButton(googleButtonRef.current, {
        theme: "outline",
        size: "large",
        text: "continue_with",
        shape: "rectangular",
        width: googleButtonRef.current.offsetWidth || 340,
      });
    } catch {
      // GSI unavailable
    }
  }, [googleReady, handleGoogleResponse]);

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg("");
    setVerifyEmail(false);

    if (!form.email.trim() || !form.password) {
      setErrorMsg("Please enter both your email and password.");
      return;
    }

    setLoading(true);
    try {
      const res = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: form.email.trim().toLowerCase(),
          password: form.password,
        }),
      });

      if (!res.ok) {
        const msg = await extractErrorMessage(res, "Invalid email or password.");
        if (res.status === 403 && msg.toLowerCase().includes("verify")) {
          setVerifyEmail(true);
        }
        setErrorMsg(msg);
        toast.error(msg);
        return;
      }

      const data = await res.json();
      toast.success("Signed in successfully!");
      await completeLogin(data);
    } catch {
      const msg = "Unable to connect to the server. Please try again.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <AuthCard>
        <CardSection>
          <AuthHeader
            title="Welcome back"
            subtitle="Sign in to continue your work with unlimited access."
          />

          {errorMsg && (
            <div className="mb-5">
              <Alert
                type="error"
                message={errorMsg}
                icon={<AlertCircle className="w-4 h-4 shrink-0" />}
              />
            </div>
          )}

          {verifyEmail && (
            <div className="mb-5">
              <SecondaryButton
                onClick={() =>
                  router.push(
                    `/verify-email?email=${encodeURIComponent(form.email.trim().toLowerCase())}`,
                  )
                }
              >
                Verify Your Email Address
              </SecondaryButton>
            </div>
          )}

          <FormContainer onSubmit={handleSubmit}>
            <InputField
              label="Email Address"
              type="email"
              value={form.email}
              onChange={(e) => {
                setForm({ ...form, email: e.target.value });
                if (errorMsg) setErrorMsg("");
              }}
              placeholder="you@example.com"
              required
              disabled={loading}
              autoComplete="email"
              id="email"
              icon={<Mail className="w-4 h-4" />}
            />

            <div className="space-y-1.5">
              <PasswordInput
                label="Password"
                value={form.password}
                onChange={(e) => {
                  setForm({ ...form, password: e.target.value });
                  if (errorMsg) setErrorMsg("");
                }}
                placeholder="Enter your password"
                required
                disabled={loading}
                showPassword={showPassword}
                onTogglePassword={() => setShowPassword((v) => !v)}
                id="password"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => router.push("/forgot-password")}
                  className="text-xs font-semibold text-purple-600 hover:text-purple-700 transition-colors"
                >
                  Forgot password?
                </button>
              </div>
            </div>

            <PrimaryButton type="submit" loading={loading} disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </PrimaryButton>
          </FormContainer>

          <Divider text="or continue with" />

          <div className="flex justify-center">
            <div ref={googleButtonRef} className="w-full flex justify-center min-h-[44px]" />
          </div>

          <p className="text-center text-sm text-gray-600 mt-6">
            Don&apos;t have an account?{" "}
            <button
              type="button"
              onClick={() =>
                router.push(
                  returnUrl && returnUrl !== "/tools"
                    ? `/register?next=${encodeURIComponent(returnUrl)}`
                    : "/register",
                )
              }
              className="font-semibold text-purple-600 hover:text-purple-700 transition-colors"
            >
              Create one free
            </button>
          </p>
        </CardSection>
      </AuthCard>
    </AuthLayout>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoadingPage />}>
      <LoginContent />
    </Suspense>
  );
}
