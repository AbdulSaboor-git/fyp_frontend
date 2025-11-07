"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion as Motion } from "framer-motion";
import { CircleCheckBig, Smile } from "lucide-react";

export default function VerifiedEmail() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => router.push("/login"), 4000);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div
      className="min-h-screen bg-cover bg-center bg-gradient-to-br from-blue-50 via-white to-blue-100 flex items-center justify-center px-4"
      style={{
        backgroundImage: `url("/images/bg.jpg")`,
      }}
    >
      <Motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-white p-10 rounded-3xl shadow-2xl text-center max-w-md w-full"
      >
        {/* ✅ Animated check icon */}
        <Motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className="flex justify-center mb-6"
        >
          <CircleCheckBig className="w-24 h-24 text-green-500" />
        </Motion.div>

        {/* ✅ Heading */}
        <Motion.h2
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-3xl font-bold text-gray-800 mb-3 flex justify-center items-center gap-2"
        >
          Email Verified
          <Smile className="w-9 h-8 text-purple-800" />
        </Motion.h2>

        <p className="text-gray-600 text-sm mb-8">
          Your email has been successfully verified. You’ll be redirected to the
          login page shortly.
        </p>

        {/* ✅ Go to login button */}
        <Motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => router.push("/login")}
          className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition duration-300 cursor-pointer"
        >
          Go to Login Now
        </Motion.button>

        <p className="text-xs text-gray-400 mt-4">
          Redirecting to Login automatically in a few seconds...
        </p>
      </Motion.div>
    </div>
  );
}
