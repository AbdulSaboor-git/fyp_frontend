"use client";

import { apiFetch } from "@/lib/api";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { Mail, User, Lock } from "lucide-react";
import {
  AuthLayout,
  AuthCard,
  AuthHeader,
  InputField,
  PasswordInput,
  PrimaryButton,
  LinkText,
  CardSection,
  Alert,
  FormContainer,
} from "@/components/ui/components";
import BrandLogo from "@/components/ui/logo";
import { useAuth } from "@/context/AuthProvider";

export default function SignupPage() {
  const router = useRouter();
  const { user } = useAuth();

  // Redirect already-logged-in users
  useEffect(() => {
    if (user) router.replace("/");
  }, [user, router]);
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

  const validateForm = () => {
    const newErrors = {};

    if (form.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }

    if (form.password !== form.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    if (!form.name.trim()) {
      newErrors.name = "Name is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  async function handleSubmit(e) {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const res = await apiFetch("/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
        }),
      });
      const data = await res.json();

      if (res.ok) {
        toast.success("Account created successfully!");
        setForm({ name: "", email: "", password: "", confirmPassword: "" });
        setTimeout(() => {
          router.push("/account-created?success=true");
        }, 100);
      } else {
        toast.error(data.message || "Failed to sign up.");
      }
    } catch {
      toast.error("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <AuthCard>
        <CardSection>
          <AuthHeader
            title="Create an Account"
            subtitle={
              <div className="">
                Join thousands of job seekers using
                <BrandLogo size="xs" titleOnly={true} showSubtitle={false} />
              </div>
            }
          />

          <FormContainer onSubmit={handleSubmit}>
            <InputField
              label="Full Name"
              type="text"
              value={form.name}
              onChange={(e) => {
                setForm({ ...form, name: e.target.value });
                setErrors({ ...errors, name: "" });
              }}
              placeholder="John Doe"
              required
              disabled={loading}
              autoComplete="name"
              id="name"
              icon={<User className="w-5 h-5" />}
              error={errors.name}
              variant="secondary"
            />

            <InputField
              label="Email Address"
              type="email"
              value={form.email}
              onChange={(e) => {
                setForm({ ...form, email: e.target.value.trim() });
                setErrors({ ...errors, email: "" });
              }}
              placeholder="you@example.com"
              required
              disabled={loading}
              autoComplete="email"
              id="email"
              icon={<Mail className="w-5 h-5" />}
              error={errors.email}
              variant="secondary"
            />

            <PasswordInput
              label="Password"
              value={form.password}
              onChange={(e) => {
                setForm({ ...form, password: e.target.value });
                setErrors({ ...errors, password: "" });
              }}
              placeholder="Create a strong password"
              required
              disabled={loading}
              showPassword={showPassword}
              onTogglePassword={() => setShowPassword(!showPassword)}
              id="password"
              error={errors.password}
              variant="secondary"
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
              onTogglePassword={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
              id="confirmPassword"
              error={errors.confirmPassword}
              variant="secondary"
            />

            {/* {form.password && form.password.length < 8 && (
              <Alert
                type="info"
                message="Password must be at least 8 characters long"
              />
            )} */}

            <PrimaryButton
              type="submit"
              loading={loading}
              disabled={loading}
              className="mt-6"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </PrimaryButton>
          </FormContainer>

          <div className="mt-6">
            <LinkText
              text="Already have an account?"
              linkText="Sign in here"
              href="/login"
            />
          </div>
        </CardSection>
      </AuthCard>
    </AuthLayout>
  );
}
