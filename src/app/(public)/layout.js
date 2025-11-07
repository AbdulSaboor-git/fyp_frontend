"use client";

import { useEffect, useState } from "react";
import { getCurrentUser, logoutUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import LoadingPage from "../loading";

export default function PublicLayout({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const u = getCurrentUser();
    setLoading(false);
    if (u) {
      redirect("home");
    }
  }, []);

  if (loading) {
    return <LoadingPage />;
  }

  return <main className="">{children}</main>;
}
