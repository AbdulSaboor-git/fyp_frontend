"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { apiFetch } from "@/lib/api";

export default function VerifyEmailPage() {
  const [message, setMessage] = useState("Verifying...");
  const searchParams = useSearchParams();
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    const token = searchParams.get("token");
    const email = searchParams.get("email");

    if (!token || !email) {
      setMessage("Invalid verification link");
      return;
    }

    async function verify() {
      try {
        const res = await apiFetch("/auth/verify-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token, email }),
        });
        const data = await res.json();
        setVerified(res.ok);
        setMessage(data.message || data.error);
      } catch {
        setMessage("Something went wrong");
      }
    }

    if (token) verify();
  }, [searchParams]);

  return (
    <div className="flex justify-center items-center min-h-screen">
      <div className="p-6 border rounded-md shadow-md w-96 text-center">
        <h2 className="text-xl font-bold">Email Verification</h2>
        <p className="mt-4">{message}</p>
        {verified && (
          <a
            href="/login"
            className="mt-6 inline-block bg-blue-600 text-white px-4 py-2 rounded"
          >
            Go to Login
          </a>
        )}
      </div>
    </div>
  );
}
