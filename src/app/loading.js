"use client";
import Image from "next/image";
import Img_Bg from "@/components/img-bg";
import Loader from "@/components/loader";

export default function LoadingPage() {
  return (
    <div className="min-h-screen flex flex-col items-center bg-white justify-center bg-fixed bg-contain sm:bg-cover sm:bg-center px-4">
      <Loader size="lg" color="purple-600" type="bars" />
    </div>
  );
}
