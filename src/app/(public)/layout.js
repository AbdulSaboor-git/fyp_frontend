"use client";

import { useEffect, useState } from "react";
import { getCurrentUser, logoutUser } from "@/lib/auth";
import LoadingPage from "../loading";
import { useRouter } from "next/navigation";

export default function PublicLayout({ children }) {
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const u = getCurrentUser();
    setLoading(false);
    if (u) {
      router.replace("home");
    }
  }, [router]);

  if (loading) {
    return <LoadingPage />;
  }

  return <main className="">{children}</main>;
}
