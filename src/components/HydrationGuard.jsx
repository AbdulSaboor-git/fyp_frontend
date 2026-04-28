"use client";

import { useEffect, useState } from "react";

/**
 * Wraps components that depend on client-side state (like AuthProvider)
 * to prevent hydration mismatches. Only renders content after hydration is complete.
 */
export function HydrationGuard({ children }) {
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  return isHydrated ? children : null;
}
