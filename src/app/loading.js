"use client";
import Image from "next/image";
import Loader from "@/components/loader";
import Img_Bg from "@/components/img-bg";

export default function LoadingPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-fixed bg-contain sm:bg-cover sm:bg-center px-4">
      {/* <Image
        src="/images/bg.jpg"
        alt="Background"
        priority
        fill
        className="object-cover"
        quality={10} // optimized size
      /> */}
      {/* Glassy overlay */}
      {/* <div className="absolute inset-0 bg-white/20 backdrop-blur-xl" /> */}
      {/* <Img_Bg /> */}
      {/* Loader */}
      <Loader size="size-2" color={"bg-purple-700"} />
    </div>
  );
}
