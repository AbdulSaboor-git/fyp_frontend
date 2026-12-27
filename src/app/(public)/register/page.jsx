"use client";

import { Suspense, useState, useEffect } from "react";
import { apiFetch, extractErrorMessage } from "@/lib/api";
import { toast } from "react-toastify";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail, User, AlertCircle } from "lucide-react";
import {
  AuthLayout,
  AuthCard,
  AuthHeader,
  InputField,
  PasswordInput,
  PrimaryButton,
  CardSection,
  Alert,
  FormContainer,
} from "@/components/ui/components";
import { useAuth } from "@/context/AuthProvider";
import { getReturnUrl, clearReturnUrl } from "@/lib/redirect";
import LoadingPage from "@/app/loading";

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const returnUrl = getReturnUrl(searchParams, "/tools");

  useEffect(() => {
    if (user) {
      clearReturnUrl();
      router.replace(returnUrl);
    }
  }, [user, router, returnUrl]);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");

  const validateForm = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Full name is required.";
    if (!form.email.trim()) newErrors.email = "Email address is required.";
    if (form.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters.";
    }
    if (form.password !== form.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match.";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");

    if (!validateForm()) return;

    setLoading(true);
    try {
      const res = await apiFetch("/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
        }),
      });

      if (res.ok) {
        toast.success("Account created! Please check your email to verify.");
        setForm({ name: "", email: "", password: "", confirmPassword: "" });
        router.push("/account-created?success=true");
      } else {
        const msg = await extractErrorMessage(res, "Could not create account. Please try again.");
        setServerError(msg);
        toast.error(msg);
      }
    } catch {
      const msg = "Unable to connect to the server. Please try again.";
      setServerError(msg);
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
            title="Create your account"
            subtitle="Get free unlimited access to all Resume AI tools."
          />

          {serverError && (
            <div className="mb-5">
              <Alert
                type="error"
                message={serverError}
                icon={<AlertCircle className="w-4 h-4 shrink-0" />}
              />
            </div>
          )}

          <FormContainer onSubmit={handleSubmit}>
            <InputField
              label="Full Name"
              type="text"
              value={form.name}
              onChange={(e) => {
                setForm({ ...form, name: e.target.value });
                setErrors({ ...errors, name: "" });
                setServerError("");
              }}
              placeholder="Jane Doe"
              required
              disabled={loading}
              autoComplete="name"
              id="name"
              icon={<User className="w-4 h-4" />}
              error={errors.name}
            />

            <InputField
              label="Email Address"
              type="email"
              value={form.email}
              onChange={(e) => {
                setForm({ ...form, email: e.target.value });
                setErrors({ ...errors, email: "" });
                setServerError("");
              }}
              placeholder="you@example.com"
              required
              disabled={loading}
              autoComplete="email"
              id="email"
              icon={<Mail className="w-4 h-4" />}
              error={errors.email}
            />

            <PasswordInput
              label="Password"
              value={form.password}
              onChange={(e) => {
                setForm({ ...form, password: e.target.value });
                setErrors({ ...errors, password: "" });
              }}
              placeholder="At least 8 characters"
              required
              disabled={loading}
              showPassword={showPassword}
              onTogglePassword={() => setShowPassword((v) => !v)}
              id="password"
              error={errors.password}
            />

            <PasswordInput
              label="Confirm Password"
              value={form.confirmPassword}
              onChange={(e) => {
                setForm({ ...form, confirmPassword: e.target.value });
                setErrors({ ...errors, confirmPassword: "" });
              }}
              placeholder="Re-enter your password"
              required
              disabled={loading}
              showPassword={showConfirmPassword}
              onTogglePassword={() => setShowConfirmPassword((v) => !v)}
              id="confirmPassword"
              error={errors.confirmPassword}
            />

            <PrimaryButton type="submit" loading={loading} disabled={loading}>
              {loading ? "Creating account..." : "Create Free Account"}
            </PrimaryButton>
          </FormContainer>

          <p className="text-center text-sm text-gray-600 mt-6">
            Already have an account?{" "}
            <button
              type="button"
              onClick={() =>
                router.push(
                  returnUrl && returnUrl !== "/tools"
                    ? `/login?next=${encodeURIComponent(returnUrl)}`
                    : "/login",
                )
              }
              className="font-semibold text-purple-600 hover:text-purple-700 transition-colors"
            >
              Sign in
            </button>
          </p>
        </CardSection>
      </AuthCard>
    </AuthLayout>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<LoadingPage />}>
      <RegisterContent />
    </Suspense>
  );
}
