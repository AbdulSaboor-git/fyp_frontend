"use client";

import React, { useEffect, useState } from "react";
import { motion as Motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  FileText,
  Menu,
  X,
  User,
  LogOut,
  Star,
  Check,
  ChevronDown,
  Mail,
  MapPin,
  Phone,
  Linkedin,
  Twitter,
  Github,
} from "lucide-react";
import { logoutUser } from "@/lib/auth";

// ==========================================
// HEADER COMPONENT
// ==========================================
export function Header({ user }) {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const navLinks = [
    { label: "Features", href: "/features" },
    { label: "Pricing", href: "/pricing" },
    { label: "How It Works", href: "/#how-it-works" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ];

  useEffect(() => {
    function handleClick(e) {
      // safer check for closest
      if (!e.target.closest || !e.target.closest(".profile-dropdown")) {
        if (profileDropdownOpen) setProfileDropdownOpen(false);
      }
    }
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [profileDropdownOpen]);

  return (
    <header className="sticky top-0 z-50 bg-purple-100/50 backdrop-blur-sm border-b shadow-lg border-gray-100">
      <nav className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => router.push("/")}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center shadow-lg">
              <FileText className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Resume AI
              </h1>
              <p className="text-xs text-gray-500 -mt-0.5">
                AI Resume Optimizer
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <button
                key={link.href}
                onClick={() => router.push(link.href)}
                className="text-gray-700 hover:text-purple-600 font-medium transition-colors"
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* Desktop Auth Buttons */}
          <div className="hidden lg:flex items-center gap-4">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors "
                >
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white font-semibold text-sm">
                    {user?.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        className=" w-full h-full object-cover rounded-full"
                        alt="profile picture"
                      />
                    ) : (
                      <span className="text-sm">
                        {(user?.name || "U").charAt(0)}
                      </span>
                    )}{" "}
                  </div>
                  <div className="hidden sm:flex flex-col text-left">
                    <span className="text-sm font-medium">
                      {user?.name ?? "User"}
                    </span>
                    <span className="text-xs text-gray-500">
                      {user?.email ?? ""}
                    </span>
                  </div>

                  <ChevronDown
                    className={`w-4 h-4 text-gray-600 ${profileDropdownOpen ? "-rotate-180" : ""} transition-all duration-200`}
                  />
                </button>

                {profileDropdownOpen && (
                  <Motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className=".profile-dropdown absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2"
                  >
                    <button
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        router.push("/dashboard");
                      }}
                      className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-3 text-gray-700"
                    >
                      <User className="w-4 h-4" />
                      Dashboard
                    </button>
                    <button
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        router.push("/profile");
                      }}
                      className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-3 text-gray-700"
                    >
                      <User className="w-4 h-4" />
                      Profile
                    </button>
                    <div className="border-t border-gray-100 my-1" />
                    <button
                      onClick={logoutUser}
                      className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-3 text-red-600"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </Motion.div>
                )}
              </div>
            ) : (
              <>
                <button
                  onClick={() => router.push("/login")}
                  className="px-5 py-2 text-gray-700 font-semibold hover:text-purple-600 transition-colors"
                >
                  Log In
                </button>
                <button
                  onClick={() => router.push("/register")}
                  className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
                >
                  Get Started Free
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <Motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="lg:hidden mt-4 pb-4 border-t border-gray-100 pt-4"
          >
            <div className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <button
                  key={link.href}
                  onClick={() => {
                    router.push(link.href);
                    setMobileMenuOpen(false);
                  }}
                  className="px-4 py-2 text-left text-gray-700 hover:bg-gray-50 rounded-lg"
                >
                  {link.label}
                </button>
              ))}
              {user ? (
                <>
                  <button
                    onClick={() => {
                      router.push("/dashboard");
                      setMobileMenuOpen(false);
                    }}
                    className="px-4 py-2 text-left text-gray-700 hover:bg-gray-50 rounded-lg"
                  >
                    Dashboard
                  </button>
                  <button
                    onClick={logoutUser}
                    className="px-4 py-2 text-left text-red-600 hover:bg-gray-50 rounded-lg"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => {
                      router.push("/login");
                      setMobileMenuOpen(false);
                    }}
                    className="px-4 py-2 text-left text-gray-700 hover:bg-gray-50 rounded-lg"
                  >
                    Log In
                  </button>
                  <button
                    onClick={() => {
                      router.push("/register");
                      setMobileMenuOpen(false);
                    }}
                    className="px-4 py-2 text-left bg-purple-600 text-white hover:bg-purple-700 rounded-lg"
                  >
                    Get Started Free
                  </button>
                </>
              )}
            </div>
          </Motion.div>
        )}
      </nav>
    </header>
  );
}

// ==========================================
// FOOTER COMPONENT
// ==========================================
export function Footer() {
  const router = useRouter();

  const footerSections = [
    {
      title: "Product",
      links: [
        { label: "Features", href: "/features" },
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
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid md:grid-cols-2 lg:grid-cols-6 gap-8 mb-8">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center shadow-lg">
                <FileText className="text-white w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Resume AI</h1>
                <p className="text-xs text-gray-400">AI Resume Optimizer</p>
              </div>
            </div>
            <p className="text-sm text-gray-400 mb-4 max-w-sm">
              Transform your resume with AI-powered optimization. Land more
              interviews and get hired faster.
            </p>
            <div className="flex gap-3">
              <a
                href="https://twitter.com"
                className="w-9 h-9 rounded-lg bg-gray-800 hover:bg-purple-600 flex items-center justify-center transition-colors"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="https://linkedin.com"
                className="w-9 h-9 rounded-lg bg-gray-800 hover:bg-purple-600 flex items-center justify-center transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href="https://github.com"
                className="w-9 h-9 rounded-lg bg-gray-800 hover:bg-purple-600 flex items-center justify-center transition-colors"
              >
                <Github className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Link Columns */}
          {footerSections.map((section) => (
            <div key={section.title}>
              <h3 className="text-white font-semibold mb-4">{section.title}</h3>
              <ul className="space-y-2">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <button
                      onClick={() => router.push(link.href)}
                      className="text-sm text-gray-400 hover:text-purple-400 transition-colors"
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
        <div className="border-t border-gray-800 pt-8 mt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-gray-400">
              © {new Date().getFullYear()} Resume AI. All rights reserved.
            </p>
            <div className="flex gap-6">
              <button
                onClick={() => router.push("/privacy")}
                className="text-sm text-gray-400 hover:text-purple-400"
              >
                Privacy
              </button>
              <button
                onClick={() => router.push("/terms")}
                className="text-sm text-gray-400 hover:text-purple-400"
              >
                Terms
              </button>
              <button
                onClick={() => router.push("/cookies")}
                className="text-sm text-gray-400 hover:text-purple-400"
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

// ==========================================
// HERO COMPONENT
// ==========================================
export function Hero({
  title,
  subtitle,
  primaryCTA,
  secondaryCTA,
  image,
  stats,
}) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-purple-50 via-white to-transparent py-20 lg:py-28">
      {/* Background Decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-purple-200 rounded-full blur-3xl opacity-20" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-pink-200 rounded-full blur-3xl opacity-20" />
      </div>

      <div className="max-w-7xl mx-auto px-6 relative">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <Motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <h1 className="text-4xl lg:text-6xl font-extrabold text-gray-900 leading-tight">
              {title}
            </h1>
            <p className="text-xl text-gray-600 leading-relaxed max-w-xl">
              {subtitle}
            </p>

            <div className="flex flex-wrap gap-4 pt-4">
              <button
                onClick={primaryCTA.onClick}
                className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-xl shadow-xl hover:shadow-2xl transition-all transform hover:scale-105"
              >
                {primaryCTA.icon}
                {primaryCTA.text}
              </button>

              {secondaryCTA && (
                <button
                  onClick={secondaryCTA.onClick}
                  className="inline-flex items-center gap-2 px-8 py-4 bg-white text-purple-600 font-bold rounded-xl shadow-lg hover:shadow-xl border-2 border-purple-600 transition-all"
                >
                  {secondaryCTA.text}
                </button>
              )}
            </div>

            {/* Stats */}
            {stats && (
              <div className="flex flex-wrap gap-8 pt-6">
                {stats.map((stat, idx) => (
                  <div key={idx}>
                    <div className="text-3xl font-bold text-purple-600">
                      {stat.value}
                    </div>
                    <div className="text-sm text-gray-600">{stat.label}</div>
                  </div>
                ))}
              </div>
            )}
          </Motion.div>

          {/* Right Image/Illustration */}
          <Motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
            className="relative"
          >
            <div className="relative w-full aspect-square max-w-lg mx-auto">
              {/* Placeholder for hero image */}
              <div className="w-full h-full border border-t-cyan-200 border-l-cyan-200 border-r-purple-300 border-b-purple-300 bg-gradient-to-br from-purple-100 via-blue-50  to-pink-100 shadow-xl rounded-3xl flex items-center justify-center">
                <FileText className="w-32 h-32 text-purple-600 opacity-50" />
              </div>
              {/* Floating elements */}
              <Motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute -top-6 -right-6 bg-white p-4 rounded-2xl shadow-xl"
              >
                <div className="text-xs text-gray-600">ATS Score</div>
                <div className="text-2xl font-bold text-green-600">95%</div>
              </Motion.div>
              <Motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute -bottom-6 -left-6 bg-white p-4 rounded-2xl shadow-xl"
              >
                <div className="text-xs text-gray-600">Interviews</div>
                <div className="text-2xl font-bold text-purple-600">3x</div>
              </Motion.div>
            </div>
          </Motion.div>
        </div>
      </div>
    </section>
  );
}

// ==========================================
// FEATURE CARD
// ==========================================
export function FeatureCard({ icon, title, description, color, index }) {
  const colorClasses = {
    purple: "from-purple-500 to-purple-600",
    blue: "from-blue-500 to-blue-600",
    green: "from-green-500 to-green-600",
    orange: "from-orange-500 to-orange-600",
    pink: "from-pink-500 to-pink-600",
    indigo: "from-indigo-500 to-indigo-600",
  };

  return (
    <Motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
      className="group bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:border-purple-200"
    >
      <div
        className={`w-14 h-14 rounded-xl bg-gradient-to-br ${colorClasses[color]} flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform`}
      >
        {icon}
      </div>
      <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600 leading-relaxed">{description}</p>
    </Motion.div>
  );
}

// ==========================================
// STATS SECTION
// ==========================================
export function StatsSection({ stats }) {
  return (
    <section className="py-16 bg-gradient-to-r from-purple-600 to-pink-600">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, idx) => (
            <Motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="text-center text-white"
            >
              <div className="flex justify-center mb-2 text-white/80">
                {stat.icon}
              </div>
              <div className="text-3xl lg:text-4xl font-bold mb-1">
                {stat.value}
              </div>
              <div className="text-sm text-white/90">{stat.label}</div>
            </Motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ==========================================
// TESTIMONIAL CARD
// ==========================================
export function TestimonialCard({
  name,
  role,
  company,
  image,
  content,
  rating,
  index,
}) {
  return (
    <Motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
      className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow"
    >
      <div className="flex gap-1 mb-4">
        {[...Array(rating)].map((_, i) => (
          <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
        ))}
      </div>
      <p className="text-gray-700 mb-6 leading-relaxed">
        &quot;{content}&quot;
      </p>
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
          {name.charAt(0)}
        </div>
        <div>
          <div className="font-semibold text-gray-900">{name}</div>
          <div className="text-sm text-gray-600">
            {role} at {company}
          </div>
        </div>
      </div>
    </Motion.div>
  );
}

// ==========================================
// PRICING CARD
// ==========================================
export function PricingCard({
  name,
  price,
  period,
  description,
  features,
  cta,
  highlighted,
  onClick,
  index,
}) {
  return (
    <Motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
      className={`relative rounded-2xl p-8 ${
        highlighted
          ? "bg-gradient-to-br from-purple-600 to-pink-600 text-white shadow-2xl scale-105"
          : "bg-white text-gray-900 shadow-lg"
      } transition-all hover:shadow-2xl`}
    >
      {highlighted && (
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-yellow-400 text-gray-900 px-4 py-1 rounded-full text-sm font-bold">
          Most Popular
        </div>
      )}

      <div className="text-center mb-8">
        <h3
          className={`text-2xl font-bold mb-2 ${highlighted ? "text-white" : "text-gray-900"}`}
        >
          {name}
        </h3>
        <div className="flex items-baseline justify-center gap-1">
          <span className="text-4xl font-extrabold">{price}</span>
          <span
            className={`text-sm ${highlighted ? "text-white/80" : "text-gray-600"}`}
          >
            /{period}
          </span>
        </div>
        <p
          className={`mt-2 text-sm ${highlighted ? "text-white/90" : "text-gray-600"}`}
        >
          {description}
        </p>
      </div>

      <ul className="space-y-3 mb-8">
        {features.map((feature, idx) => (
          <li key={idx} className="flex items-start gap-3">
            <Check
              className={`w-5 h-5 flex-shrink-0 mt-0.5 ${highlighted ? "text-white" : "text-green-600"}`}
            />
            <span
              className={`text-sm ${highlighted ? "text-white/95" : "text-gray-700"}`}
            >
              {feature}
            </span>
          </li>
        ))}
      </ul>

      <button
        onClick={onClick}
        className={`w-full py-3 rounded-lg font-semibold transition-all ${
          highlighted
            ? "bg-white text-purple-600 hover:bg-gray-100"
            : "bg-purple-600 text-white hover:bg-purple-700"
        }`}
      >
        {cta}
      </button>
    </Motion.div>
  );
}

// ==========================================
// FAQ ITEM
// ==========================================
export function FAQItem({ question, answer, index }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.05 }}
      className="bg-white rounded-xl shadow-md overflow-hidden"
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
      >
        <span className="font-semibold text-gray-900">{question}</span>
        <ChevronDown
          className={`w-5 h-5 text-gray-600 transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>
      <Motion.div
        initial={false}
        animate={{ height: isOpen ? "auto" : 0 }}
        className="overflow-hidden"
      >
        <div className="px-6 pb-4 text-gray-700 leading-relaxed">{answer}</div>
      </Motion.div>
    </Motion.div>
  );
}

// ==========================================
// CTA SECTION
// ==========================================
export function CTASection({ title, subtitle, primaryCTA, secondaryCTA }) {
  return (
    <section className="py-20 bg-gradient-to-r from-purple-600 to-pink-600">
      <div className="max-w-4xl mx-auto px-6 text-center">
        <Motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="space-y-6"
        >
          <h2 className="text-4xl lg:text-5xl font-extrabold text-white leading-tight">
            {title}
          </h2>
          <p className="text-xl text-white/90 max-w-2xl mx-auto">{subtitle}</p>

          <div className="flex flex-wrap justify-center gap-4 pt-6">
            <button
              onClick={primaryCTA.onClick}
              className="inline-flex items-center gap-2 px-8 py-4 bg-white text-purple-600 font-bold rounded-xl shadow-xl hover:shadow-2xl transition-all transform hover:scale-105"
            >
              {primaryCTA.text}
              {primaryCTA.icon}
            </button>

            {secondaryCTA && (
              <button
                onClick={secondaryCTA.onClick}
                className="inline-flex items-center gap-2 px-8 py-4 bg-transparent text-white font-bold rounded-xl border-2 border-white hover:bg-white hover:text-purple-600 transition-all"
              >
                {secondaryCTA.text}
              </button>
            )}
          </div>
        </Motion.div>
      </div>
    </section>
  );
}
