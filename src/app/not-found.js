"use client";
import Header from "@/components/layout/header";
import { BackButton } from "@/components/ui/components";
import { getUserProfile } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import LoadingPage from "./loading";
import {
  FileExclamationPoint,
  FileExclamationPointIcon,
  LucideAArrowDown,
  LucideFileExclamationPoint,
} from "lucide-react";

export default function NotFoundPage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function fetchData() {
      const data = await getUserProfile();
      if (data) {
        setUser(data);
      }
      setLoading(false);
    }
    fetchData();
  }, []);

  if (loading) {
    return <LoadingPage />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50">
      <Header user={user} />
      <div className="mx-auto p-4 sm:p-6 max-w-7xl w-full">
        <BackButton
          onClick={() => {
            router.push("/");
          }}
        />
        <div className="h-[50vh] w-full flex flex-col items-center justify-center gap-4">
          <div className="flex items-center justify-center gap-2 text-3xl font-bold text-gray-700">
            <LucideFileExclamationPoint size={40} />
            Page Not Found
          </div>
          <p>Sorry, the page you requested is unavailable.</p>
        </div>
      </div>
    </div>
  );
}
