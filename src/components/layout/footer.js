// ==========================================
// FOOTER COMPONENT
"use client";
import { FileText, Github, Linkedin, Twitter } from "lucide-react";
import { useRouter } from "next/navigation";

// ==========================================
export default function Footer() {
  const router = useRouter();

  const footerSections = [
    {
      title: "Product",
      links: [
        { label: "Tools", href: "/tools" },
        { label: "Pricing", href: "/pricing" },
        { label: "Resume Optimizer", href: "/optimize-resume" },
        { label: "Resume Builder", href: "/build-resume" },
        { label: "Job Search", href: "/job-search" },
        { label: "ATS Checker", href: "/ats-checker" },
      ],
    },
    {
      title: "Resources",
      links: [
        { label: "How It Works", href: "/#how-it-works" },
        { label: "Resume Templates", href: "/templates" },
        { label: "Career Blog", href: "/blog" },
        { label: "Resume Tips", href: "/resume-tips" },
        { label: "Help Center", href: "/help" },
        { label: "API Documentation", href: "/api-docs" },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About Us", href: "/about" },
        { label: "Contact", href: "/contact" },
        { label: "Careers", href: "/careers" },
        { label: "Press Kit", href: "/press" },
        { label: "Partners", href: "/partners" },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Privacy Policy", href: "/privacy" },
        { label: "Terms of Service", href: "/terms" },
        { label: "Cookie Policy", href: "/cookies" },
        { label: "GDPR", href: "/gdpr" },
      ],
    },
  ];

  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-6 gap-6 sm:gap-8 mb-8">
          {/* Brand Column */}
          <div className="col-span-2 lg:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center shadow-lg">
                <FileText className="text-white w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-white">
                  Resume AI
                </h1>
                <p className="text-xs text-gray-400">AI Resume Optimizer</p>
              </div>
            </div>
            <p className="text-sm text-gray-400 mb-4 max-w-sm">
              Transform your resume with AI-powered optimization. Land more
              interviews and get hired faster.
            </p>
            <div className="flex gap-2 sm:gap-3">
              <a
                href="https://twitter.com"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-gray-800 hover:bg-purple-600 flex items-center justify-center transition-colors"
              >
                <Twitter className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </a>
              <a
                href="https://linkedin.com"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-gray-800 hover:bg-purple-600 flex items-center justify-center transition-colors"
              >
                <Linkedin className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </a>
              <a
                href="https://github.com"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-gray-800 hover:bg-purple-600 flex items-center justify-center transition-colors"
              >
                <Github className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </a>
            </div>
          </div>

          {/* Link Columns */}
          {footerSections.map((section) => (
            <div key={section.title}>
              <h3 className="text-white font-semibold mb-3 sm:mb-4 text-sm sm:text-base">
                {section.title}
              </h3>
              <ul className="space-y-1.5 sm:space-y-2">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <button
                      onClick={() => router.push(link.href)}
                      className="text-xs sm:text-sm text-gray-400 hover:text-purple-400 transition-colors text-left"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 pt-6 sm:pt-8 mt-6 sm:mt-8">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-xs sm:text-sm text-gray-400 text-center sm:text-left">
              © {new Date().getFullYear()} Resume AI. All rights reserved.
            </p>
            <div className="flex gap-4 sm:gap-6">
              <button
                onClick={() => router.push("/privacy")}
                className="text-xs sm:text-sm text-gray-400 hover:text-purple-400"
              >
                Privacy
              </button>
              <button
                onClick={() => router.push("/terms")}
                className="text-xs sm:text-sm text-gray-400 hover:text-purple-400"
              >
                Terms
              </button>
              <button
                onClick={() => router.push("/cookies")}
                className="text-xs sm:text-sm text-gray-400 hover:text-purple-400"
              >
                Cookies
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
