"use client";

import { useRouter, usePathname } from "next/navigation";
import { PathTrack } from "@/components/ui/components";

export default function AutoBreadcrumb({ className }) {
  const router = useRouter();
  const pathname = usePathname();

  const path = [
    { label: "Home", onClick: () => router.push("/") },
    ...pathname
      .split("/")
      .filter(Boolean)
      .map((segment, index, arr) => {
        const href = "/" + arr.slice(0, index + 1).join("/");

        return {
          label: decodeURIComponent(segment)
            .replace(/-/g, " ")
            .replace(/\b\w/g, (c) => c.toUpperCase()),
          onClick:
            index !== arr.length - 1 ? () => router.push(href) : undefined,
        };
      }),
  ];

  return <PathTrack className={className} path={path} />;
}
