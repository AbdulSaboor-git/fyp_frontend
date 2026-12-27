"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { buildAuthUrl } from "@/lib/redirect";
import LoadingPage from "@/app/loading";

export default function ProtectedLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      router.replace(buildAuthUrl("/login", pathname));
    } else {
      setReady(true);
    }
  }, [router, pathname]);

  if (!ready) return <LoadingPage />;

  return <main className="bg-white">{children}</main>;
}
