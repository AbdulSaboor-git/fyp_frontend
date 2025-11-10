"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion as Motion } from "framer-motion";
import { CircleCheckBig, LogIn } from "lucide-react";
import LoadingPage from "@/app/loading";

export default function AccountCreated() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const success = searchParams.get("success");

  // Redirect if success query is missing
  useEffect(() => {
    if (success !== "true") {
      router.replace("/login");
    }
  }, [success, router]);

  // // Auto-redirect to login after 6 seconds
  // useEffect(() => {
  //   if (success === "true") {
  //     const timer = setTimeout(() => router.replace("/login"), 6000);
  //     return () => clearTimeout(timer);
  //   }
  // }, [success, router]);

  if (success !== "true") return <LoadingPage />; // Prevent rendering for invalid access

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
          className="text-3xl font-bold text-gray-800 mb-3"
        >
          Account Created Successfully
        </Motion.h2>

        <p className="text-gray-600 text-sm mb-8">
          Your account has been successfully created! A verification email has
          been sent to your inbox. Please click the link in the email to
          activate your account. <br />
          <br />
          If you do not see the email, please check your spam or promotions
          folder.
        </p>

        {/* ✅ Go to login button */}
        <Motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => router.push("/login")}
          className="w-full py-3 mt-3 text-white rounded-lg cursor-pointer font-semibold  shadow-md hover:shadow-lg bg-purple-600 hover:bg-purple-700 transition-all flex items-center justify-center gap-2"
        >
          <LogIn className="w-5 h-5" />
          Return to Login
        </Motion.button>

        {/* <p className="text-xs text-gray-400 mt-4">
          Redirecting to login automatically in a few seconds...
        </p> */}
      </Motion.div>
    </div>
  );
}
