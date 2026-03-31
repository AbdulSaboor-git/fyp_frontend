"use client";

import { useEffect, useState } from "react";

export default function ProtectedLayout({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // useEffect(() => {
  //   const u = getCurrentUser();
  //   if (u) {
  //     setUser(u);
  //     setLoading(false);
  //   } else {
  //     // Not logged in → redirect
  //     logoutUser();
  //   }
  // }, []);

  // if (loading && !user) {
  //   return <LoadingPage />;
  // }

  return <main className="bg-white">{children}</main>;
}
