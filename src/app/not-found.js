"use client";

import { motion as Motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FileQuestion, Home } from "lucide-react";
import Header from "@/components/layout/header";
import { getUserProfile } from "@/lib/auth";
import LoadingPage from "./loading";
import { BackButton, PrimaryButton } from "@/components/ui/components";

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
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 relative overflow-hidden">
      <Header user={user} />
      <div className="max-w-7xl mx-auto p-4 sm:p-6">
        <BackButton
          onClick={() => {
            router.back();
          }}
          returnTo="back"
        />

        {/* Main Content */}
        <div className="relative z-10 min-h-[calc(100vh-180px)] sm:min-h-[calc(100vh-200px)] flex items-center justify-center px-4">
          <Motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-2xl mx-auto w-full"
          >
            {/* Animated 404 Icon */}
            <Motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="mb-6 sm:mb-8 relative inline-block"
            >
              <div className="relative">
                {/* Background Circle */}
                <div className="w-24 h-24 sm:w-32 sm:h-32 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center">
                  <FileQuestion className="w-12 h-12 sm:w-16 sm:h-16 text-purple-600" />
                </div>

                {/* Animated Ring */}
                <Motion.div
                  className="absolute inset-0 border-2 sm:border-4 border-purple-400 rounded-full"
                  animate={{
                    scale: [1, 1.2],
                    opacity: [0.5, 0],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeOut",
                  }}
                />
              </div>
            </Motion.div>

            {/* Error Code */}
            <Motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-7xl sm:text-8xl md:text-9xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 mb-3 sm:mb-4"
            >
              404
            </Motion.h1>

            {/* Title */}
            <Motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-3 sm:mb-4 px-4"
            >
              Page Not Found
            </Motion.h2>

            {/* Description */}
            <Motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="text-base sm:text-lg text-gray-600 mb-6 sm:mb-8 max-w-md mx-auto px-4"
            >
              Oops! The page you&apos;re looking for seems to have wandered off.
              Let&apos;s get you back on track.
            </Motion.p>
            <PrimaryButton
              onClick={() => {
                router.push("/");
              }}
              icon={<Home />}
              className="max-w-fit"
            >
              Return to Home
            </PrimaryButton>
          </Motion.div>
        </div>
      </div>
    </div>
  );
}
