"use client";

import { useEffect } from "react";
import { redirect } from "next/navigation";
import LoadingPage from "@/app/loading";

export default function HomePage() {
  useEffect(() => {
    redirect("/");
  }, []);

  return <LoadingPage />;
}
