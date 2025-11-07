"use client";
import { motion as Motion } from "framer-motion";
import { useEffect, useState } from "react";
import { AiOutlineHome } from "react-icons/ai"; // estate-themed unique icon

export default function LoadingPage() {
  const [dots, setDots] = useState(".");

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? "." : prev + "."));
    }, 400);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center bg-fixed bg-contain sm:bg-cover sm:bg-center px-4"
      style={{
        backgroundImage: "url('/images/bg.jpg')",
      }}
    >
      {/* Glassy overlay */}
      <div className="absolute inset-0 bg-white/20 backdrop-blur-xl" />

      {/* Loader */}
      <div className="w-16 h-16 border-4 border-purple-300 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}
