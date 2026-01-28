import { motion as Motion } from "framer-motion";
import React from "react";

export default function Loader({ color, size }) {
  return (
    <div className={`flex items-center gap-2 h-10`}>
      {[0, 1, 2].map((i) => (
        <Motion.span
          key={i}
          className={` ${size || "size-2"} aspect-square rounded-full ${color || "bg-purple-700"}`}
          animate={{
            y: [4, -4, 4],
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 0.5,
            ease: "easeInOut",
            repeat: Infinity,
            delay: i * 0.12,
          }}
        />
      ))}
    </div>
  );
}
