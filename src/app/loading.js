"use client";
import Image from "next/image";
import Loader from "@/components/loader";
import Img_Bg from "@/components/img-bg";

export default function LoadingPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-fixed bg-contain sm:bg-cover sm:bg-center px-4">
      <Loader size="lg" color="bg-purple-700" type="bars" />
    </div>
  );
}
