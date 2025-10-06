"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiFetch } from "@/lib/api";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");
  const [verifyEmail, setVerifyEmail] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("Logging in...");
    try {
      const res = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (res.status === 403) {
        setMessage(
          "Email not verified! Please verify your email before logging in."
        );
        setVerifyEmail(true);
        return;
      }

      if (res.status === 401) {
        setMessage("Invalid email or password");
        return;
      }

      if (res.ok) {
        localStorage.setItem("accessToken", data.accessToken);
        localStorage.setItem("refreshToken", data.refreshToken);
        router.push("/");
      } else {
        setMessage(data.error);
      }
    } catch (err) {
      setMessage("Error connecting to server");
    } finally {
      setLoading(false);
    }
  }

  async function resendEmail() {
    setLoading(true);
    setMessage("Sending verification email...");
    try {
      const res = await apiFetch("/auth/resend-verification", {
        method: "POST",
        body: JSON.stringify({ email: form.email }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage("✅ Verification email sent. Check your inbox!");
      } else {
        setMessage(data.error || "Failed to send email");
      }
    } catch (err) {
      console.error("Resend error:", err);
      setMessage("Error connecting to server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col justify-center items-center min-h-screen">
      <form
        onSubmit={handleSubmit}
        className="p-6 border rounded-md shadow-md w-96 space-y-4"
      >
        <h2 className="text-2xl font-bold text-center">Login</h2>

        <input
          type="email"
          placeholder="Email"
          id="email"
          autoComplete="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full p-2 border rounded"
        />
        <input
          type="password"
          id="password"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="w-full p-2 border rounded"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-green-600 text-white p-2 rounded"
        >
          Login
        </button>

        {message && <p className="text-sm mt-2 text-center">{message}</p>}

        <div className="flex justify-between text-sm mt-4">
          <Link
            href="/forgot-password"
            className="text-blue-600 hover:underline"
          >
            Forgot Password?
          </Link>
          <Link href="/sign-up" className="text-blue-600 hover:underline">
            Create Account
          </Link>
        </div>
      </form>
      {verifyEmail && (
        <div>
          <button
            disabled={loading}
            className="ml-4 mt-4 p-2 bg-blue-600 text-white rounded"
            onClick={resendEmail}
          >
            Verify Email
          </button>
        </div>
      )}
    </div>
  );
}
