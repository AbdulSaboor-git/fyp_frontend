"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion as Motion } from "framer-motion";
import { CircleCheckBig } from "lucide-react";
import LoadingPage from "@/app/loading";

export default function ChangePasswordSuccessful() {
  const router = useRouter();
  const [isAllowed, setIsAllowed] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const status = params.get("status");

    if (status !== "success") {
      // Direct visit -> redirect immediately
      router.replace("/login");
      return;
    }
    setIsAllowed(true);
    const timer = setTimeout(() => router.replace("/login"), 6000);
    return () => clearTimeout(timer);
  }, [router]);

  if (!isAllowed) {
    return <LoadingPage />;
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-fixed bg-contain sm:bg-cover sm:bg-center "
      style={{
        backgroundImage: "url('/images/bg.jpg')",
      }}
    >
      {/* Card */}
      <Motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative bg-white/90 backdrop-blur-xl rounded-3xl w-full max-w-md p-8 sm:p-10 text-center shadow shadow-purple-300"
      >
        {/* ✅ Animated success icon */}
        <Motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 18 }}
          className="flex justify-center mb-6"
        >
          <CircleCheckBig className="w-24 h-24 text-green-500" />
        </Motion.div>

        <Motion.h2
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3"
        >
          Password Change Successful
        </Motion.h2>

        <p className="text-gray-600 text-sm mb-8">
          Your password has been changed successfully. You’ll be redirected to
          the login page shortly.
        </p>

        <Motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => router.replace("/login")}
          className="w-full py-3 bg-purple-700 text-white font-semibold rounded-xl shadow-md hover:bg-purple-800 hover:shadow-lg transition duration-300 cursor-pointer"
        >
          Go to Login Now
        </Motion.button>

        <p className="text-xs text-gray-400 mt-4">
          Redirecting to login automatically in a few seconds...
        </p>
      </Motion.div>
    </div>
  );
}
