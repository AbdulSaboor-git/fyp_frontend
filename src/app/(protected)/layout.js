"use client";

// =============================================================================
// src/app/(protected)/layout.js
//
// Guards all routes under (protected): /home, /profile, /view-resume, etc.
// Tools have been moved to (public)/tools and are NOT guarded here.
//
// If no valid token → redirect to /login.
// =============================================================================

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import LoadingPage from "@/app/loading";

export default function ProtectedLayout({ children }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      router.replace("/login");
    } else {
      setReady(true);
    }
  }, [router]);

  if (!ready) return <LoadingPage />;

  return <main className="bg-white">{children}</main>;
}
