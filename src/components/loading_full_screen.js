"use client";

import { motion as Motion } from "framer-motion";
import { FileText } from "lucide-react";
import Loader from "@/components/loader";

export default function LoadingFullScreen() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#fafafa] relative overflow-hidden">

      {/* Main Content */}
      <Motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 flex flex-col items-center gap-8"
      >
        {/* Logo with Animation */}
        <Motion.div
          animate={{
            y: [0, -10, 0],
          }}
          transition={{
            duration: 2,
            ease: "easeInOut",
            repeat: Infinity,
          }}
          className="relative"
        >
          <div className="w-16 h-16 rounded-2xl bg-purple-600 flex items-center justify-center shadow-md">
            <FileText className="w-10 h-10 text-white" />
          </div>

          {/* Pulse Ring */}
          <Motion.div
            className="absolute inset-0 rounded-2xl bg-purple-400"
            animate={{
              scale: [1, 1.3],
              opacity: [0.5, 0],
            }}
            transition={{
              duration: 2,
              ease: "easeOut",
              repeat: Infinity,
            }}
          />
        </Motion.div>

        {/* Brand Name */}
        <Motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-center"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Resume AI
          </h1>
          <p className="text-gray-600 text-sm font-medium">
            AI-Powered Resume Optimization
          </p>
        </Motion.div>

        {/* Loader */}
        <Motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          <Loader size="lg" color="purple-600" type="bars" />
        </Motion.div>

        {/* Loading Text */}
        <Motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{
            delay: 0.6,
            duration: 2,
            ease: "easeInOut",
            repeat: Infinity,
          }}
          className="text-gray-500 text-sm font-medium"
        >
          Loading your experience...
        </Motion.div>
      </Motion.div>

      {/* Bottom Progress Indicator */}
      <Motion.div
        className="absolute bottom-0 left-0 right-0 h-1 bg-purple-600"
        initial={{ scaleX: 0, originX: 0 }}
        animate={{ scaleX: [0, 1, 0] }}
        transition={{
          duration: 2,
          ease: "easeInOut",
          repeat: Infinity,
        }}
      />
    </div>
  );
}
