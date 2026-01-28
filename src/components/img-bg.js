"use client";
import Image from "next/image";

export default function Img_Bg({ className }) {
  return (
    <div className={`${className}`}>
      <Image
        src="/images/bg.jpg"
        alt="Background"
        priority
        fill
        className="object-cover"
        quality={20}
      />
      {/* Glassy overlay */}
      <div className="absolute inset-0 bg-white/20 backdrop-blur-xl" />
    </div>
  );
}
