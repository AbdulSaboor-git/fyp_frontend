"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { apiFetch } from "@/lib/api";

export default function ResetPasswordPage() {
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const searchParams = useSearchParams();
  const [isReset, setIsReset] = useState(false);
  const [loading, setLoading] = useState(false);

  const token = searchParams.get("token");

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("resetting password...");
    try {
      const res = await apiFetch("/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });
      const data = await res.json();
      setIsReset(res.ok);
      setMessage(res.ok ? data.message : data.error || "Something went wrong");
    } catch {
      setMessage("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!token) {
      setMessage("Invalid verification link");
      return;
    }
  }, []);

  return (
    <div className="flex justify-center items-center min-h-screen">
      <form
        onSubmit={handleSubmit}
        className="p-6 border rounded-md shadow-md w-96 space-y-4"
      >
        <h2 className="text-2xl font-bold">Reset Password</h2>
        <input
          type="password"
          placeholder="New Password"
          disabled={isReset || !token || loading}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="w-full p-2 border rounded"
        />
        <button
          type="submit"
          disabled={isReset || !token || loading}
          className="w-full bg-blue-600 text-white p-2 rounded"
        >
          Reset Password
        </button>
        {message && <p className="text-sm mt-2">{message}</p>}
        {isReset && (
          <button
            className="w-full bg-green-600 text-white p-2 rounded mt-4"
            onClick={() => (window.location.href = "/login")}
          >
            Login
          </button>
        )}
      </form>
    </div>
  );
}
