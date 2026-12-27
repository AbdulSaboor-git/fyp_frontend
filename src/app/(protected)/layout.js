"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthProvider";
import { buildAuthUrl } from "@/lib/redirect";
import LoadingPage from "@/app/loading";

export default function ProtectedLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.replace(buildAuthUrl("/login", pathname));
    }
  }, [loading, user, router, pathname]);

  if (loading || !user) return <LoadingPage />;

  return <main className="bg-white">{children}</main>;
}
