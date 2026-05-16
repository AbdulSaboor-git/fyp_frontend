"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { toast } from "react-toastify";
import { Mail, Lock } from "lucide-react";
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
import BrandLogo from "@/components/ui/logo";
import { useAuth } from "@/context/AuthProvider";
import { getUserProfile, getUserProfileFromLocalStorage } from "@/lib/auth";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [verifyEmail, setVerifyEmail] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleReady, setGoogleReady] = useState(false);
  const { user, setUser } = useAuth();
  const googleButtonRef = useRef(null);
  const router = useRouter();

  // Redirect already-logged-in users away from login page
  useEffect(() => {
    if (user) router.replace("/");
  }, [user, router]);

  // Detect Google script load
  useEffect(() => {
    if (window.google) {
      setGoogleReady(true);
      return;
    }

    function handleLoaded() {
      setGoogleReady(true);
    }

    window.addEventListener("google-gsi-loaded", handleLoaded);
    return () => window.removeEventListener("google-gsi-loaded", handleLoaded);
  }, []);

  async function onLogin(data) {
    localStorage.setItem("resumeai-accessToken", data.accessToken);
    localStorage.setItem("resumeai-refreshToken", data.refreshToken);

    const user = await getUserProfile(); // <-- must await

    if (user) {
      setUser(user);
    }

    router.push("/");
  }

  useEffect(() => {
    let interval;

    function checkGoogle() {
      if (window.google?.accounts?.id) {
        setGoogleReady(true);
        clearInterval(interval);
      }
    }

    checkGoogle();
    interval = setInterval(checkGoogle, 100);

    return () => clearInterval(interval);
  }, []);

  // Google Login Handler
  const handleGoogleResponse = useCallback(
    async (response) => {
      try {
        setLoading(true);
        // toast.info("Signing in with Google...");

        const res = await apiFetch("/auth/google-login", {
          method: "POST",
          body: JSON.stringify({
            credential: (response?.credential || "").trim(),
          }),
        });

        const data = await res.json();

        if (!res.ok) {
          toast.error(data.message || "Google login failed");
          return;
        }

        if (!data.accessToken || !data.refreshToken) {
          toast.error("Invalid server response");
          return;
        }

        onLogin(data);
      } catch (err) {
        toast.error("Google login failed");
      } finally {
        setLoading(false);
      }
    },
    [router],
  );

  // Initialize Google button
  useEffect(() => {
    if (!googleReady || !googleButtonRef.current) return;
    if (googleButtonRef.current.childNodes.length > 0) return;

    try {
      google.accounts.id.initialize({
        client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
        callback: handleGoogleResponse,
      });

      google.accounts.id.renderButton(googleButtonRef.current, {
        theme: "outline",
        size: "large",
        text: "continue_with",
        logo_alignment: "center",
        shape: "pill",
      });
    } catch (err) {
      console.error("Google init failed:", err);
    }
  }, [googleReady, handleGoogleResponse]);

  // Standard login
  async function handleSubmit(e) {
    e.preventDefault();

    const email = form.email.trim().toLowerCase();
    const password = form.password.trim();

    if (!email || !password) {
      toast.error("Please fill in all fields");
      return;
    }

    setLoading(true);

    try {
      const res = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.status === 403) {
        toast.error("Email not verified. Please verify first.");
        setVerifyEmail(true);
        return;
      }

      if (!res.ok) {
        toast.error("Invalid email or password");
        return;
      }

      // if (!res.ok) {
      //   toast.error(data.error || "Login failed");
      //   return;
      // }

      if (!data.accessToken || !data.refreshToken) {
        toast.error("Invalid server response");
        return;
      }

      onLogin(data);
    } catch {
      toast.error("Something went wrong!");
    } finally {
      setLoading(false);
    }
  }

  function goToVerify() {
    router.push(`/verify-email?email=${encodeURIComponent(form.email)}`);
  }

  return (
    <AuthLayout>
      <AuthCard>
        <CardSection>
          <AuthHeader
            title="Welcome Back 👋"
            subtitle={
              <div className="flex items-center justify-center gap-2">
                Sign in to continue to
                <BrandLogo size="xs" titleOnly={true} showSubtitle={false} />
              </div>
            }
          />

          <FormContainer onSubmit={handleSubmit}>
            <InputField
              label="Email Address"
              type="email"
              value={form.email}
              onChange={(e) =>
                setForm({ ...form, email: e.target.value.trim() })
              }
              placeholder="you@example.com"
              required
              disabled={loading}
              autoComplete="email"
              id="email"
              icon={<Mail className="w-5 h-5" />}
              variant="secondary"
            />

            <PasswordInput
              label="Password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Enter your password"
              required
              disabled={loading}
              showPassword={showPassword}
              onTogglePassword={() => setShowPassword(!showPassword)}
              id="password"
              variant="secondary"
            />

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => router.push("/forgot-password")}
                className="text-sm text-purple-600 hover:text-purple-700 font-medium hover:underline"
              >
                Forgot Password?
              </button>
            </div>

            <PrimaryButton type="submit" loading={loading} disabled={loading}>
              {loading ? "Signing in" : "Sign In"}
            </PrimaryButton>

            {verifyEmail && (
              <Alert
                type="warning"
                message="Please verify your email address before signing in."
                icon={<Mail className="w-5 h-5" />}
              />
            )}

            {verifyEmail && (
              <SecondaryButton
                onClick={goToVerify}
                disabled={loading}
                className="bg-yellow-50 border-yellow-300 text-yellow-700 hover:bg-yellow-100"
              >
                Verify Account
              </SecondaryButton>
            )}
          </FormContainer>

          <Divider text="or continue with" />

          <GoogleSignInButton
            buttonRef={googleButtonRef}
            isReady={googleReady}
          />

          <div className="mt-6 space-y-2">
            <LinkText
              text="Don't have an account?"
              linkText="Register here"
              href="/register"
            />
          </div>
        </CardSection>
      </AuthCard>
    </AuthLayout>
  );
}
