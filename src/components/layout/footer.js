"use client";
import { FileText } from "lucide-react";
import { useRouter } from "next/navigation";

export default function Footer() {
  const router = useRouter();
  const year = new Date().getFullYear();

  const sections = [
    {
      title: "Product",
      links: [
        { label: "Tools Hub", href: "/tools" },
        { label: "Resume Builder", href: "/tools/resume-builder" },
        { label: "Resume Parser", href: "/tools/resume-parser" },
        { label: "ATS Score Checker", href: "/tools/resume-quality-and-ats-score" },
        { label: "Resume Optimizer", href: "/tools/optimize-resume" },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About", href: "/about" },
        { label: "How It Works", href: "/how-it-works" },
        { label: "Pricing", href: "/pricing" },
        { label: "Contact", href: "/contact" },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Privacy Policy", href: "/privacy" },
        { label: "Terms of Service", href: "/terms" },
      ],
    },
  ];

  return (
    <footer className="bg-gray-900 text-gray-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 mb-10">
          {/* Brand */}
          <div className="col-span-2 sm:col-span-1">
            <button onClick={() => router.push("/")} className="flex items-center gap-2.5 mb-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
                <FileText className="text-white w-4 h-4" />
              </div>
              <span className="text-white font-bold text-base">Resume AI</span>
            </button>
            <p className="text-sm text-gray-500 leading-relaxed max-w-[200px]">
              AI-powered tools to build, parse, and optimize your resume.
            </p>
          </div>

          {/* Link columns */}
          {sections.map((section) => (
            <div key={section.title}>
              <h3 className="text-white text-sm font-semibold mb-3">{section.title}</h3>
              <ul className="space-y-2">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <button
                      onClick={() => router.push(link.href)}
                      className="text-sm text-gray-500 hover:text-purple-400 transition-colors text-left"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-gray-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-600">© {year} Resume AI. All rights reserved.</p>
          <div className="flex gap-5">
            <button onClick={() => router.push("/privacy")} className="text-xs text-gray-600 hover:text-purple-400 transition-colors">Privacy</button>
            <button onClick={() => router.push("/terms")} className="text-xs text-gray-600 hover:text-purple-400 transition-colors">Terms</button>
          </div>
        </div>
      </div>
    </footer>
  );
}
