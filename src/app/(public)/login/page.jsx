"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiFetch } from "@/lib/api";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");
  const [verifyEmail, setVerifyEmail] = useState(false);
  const [loading, setLoading] = useState(false);
  const googleButtonRef = useRef(null);
  const router = useRouter();

  // ✅ Initialize Google Sign-In once
  useEffect(() => {
    /* global google */
    if (window.google && googleButtonRef.current) {
      google.accounts.id.initialize({
        client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
        callback: handleGoogleResponse,
      });

      google.accounts.id.renderButton(googleButtonRef.current, {
        theme: "outline",
        size: "large",
        width: 320,
      });
    }
  }, []);

  // ✅ Handle Google login success
  async function handleGoogleResponse(response) {
    try {
      setLoading(true);
      setMessage("Signing in with Google...");

      const res = await apiFetch("/auth/google-login", {
        method: "POST",
        body: JSON.stringify({ credential: response.credential }),
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem("accessToken", data.accessToken);
        localStorage.setItem("refreshToken", data.refreshToken);
        router.push("/");
      } else {
        setMessage(data.message || "Google login failed");
      }
    } catch (err) {
      console.error("Google login error:", err);
      setMessage("Google login failed");
    } finally {
      setLoading(false);
    }
  }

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
        setMessage("Email not verified! Please verify your email first.");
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
          className="w-full bg-green-600 text-white p-2 rounded hover:bg-green-700 transition"
        >
          {loading ? "Please wait..." : "Login"}
        </button>

        <div className="my-2 text-center text-gray-500 text-sm">or</div>

        {/* ✅ Google Sign-In Button */}
        <div
          ref={googleButtonRef}
          className="flex justify-center"
          id="google-signin-button"
        ></div>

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
