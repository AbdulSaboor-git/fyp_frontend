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
import { PrimaryButton, SecondaryButton } from "./components";
import { BrandLogoOnly } from "./logo";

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
    <section className="relative overflow-hidden bg-gradient-to-b from-purple-50 via-white to-transparent py-12 sm:py-16 lg:py-28">
      {/* Background Decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 sm:-top-40 -right-20 sm:-right-40 w-48 sm:w-96 h-48 sm:h-96 bg-purple-200 rounded-full blur-3xl opacity-20" />
        <div className="absolute -bottom-20 sm:-bottom-40 -left-20 sm:-left-40 w-48 sm:w-96 h-48 sm:h-96 bg-pink-200 rounded-full blur-3xl opacity-20" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative">
        <div className="grid lg:grid-cols-2 gap-8 sm:gap-12 items-center">
          {/* Left Content */}
          <Motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-4 sm:space-y-6 text-center lg:text-left"
          >
            <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-extrabold text-gray-900 leading-tight">
              {title}
            </h1>
            <p className="text-base sm:text-lg lg:text-xl text-gray-600 leading-relaxed max-w-xl mx-auto lg:mx-0">
              {subtitle}
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4 pt-4 justify-center lg:justify-start">
              <PrimaryButton
                className="w-full sm:w-auto"
                onClick={primaryCTA.onClick}
              >
                <span className="flex items-center justify-center gap-2">
                  {primaryCTA.icon}
                  {primaryCTA.text}
                </span>
              </PrimaryButton>

              {secondaryCTA && (
                <SecondaryButton
                  onClick={secondaryCTA.onClick}
                  className="w-full sm:w-auto text-purple-600 border-purple-600 hover:border-purple-600"
                >
                  {secondaryCTA.text}
                </SecondaryButton>
              )}
            </div>

            {/* Stats */}
            {stats && (
              <div className="flex flex-wrap justify-center lg:justify-start gap-6 sm:gap-8 pt-6">
                {stats.map((stat, idx) => (
                  <div key={idx} className="text-center lg:text-left">
                    <div className="text-2xl sm:text-3xl font-bold text-purple-600">
                      {stat.value}
                    </div>
                    <div className="text-xs sm:text-sm text-gray-600">
                      {stat.label}
                    </div>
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
            className="relative mt-8 lg:mt-0"
          >
            <div className="relative w-full aspect-square max-w-md lg:max-w-lg mx-auto">
              {/* Placeholder for hero image */}
              <div
                className="w-full h-full border border-t-cyan-200 border-l-cyan-200 border-r-purple-300 border-b-purple-300 bg-gradient-to-br from-purple-100 via-blue-50 to-pink-100 
              shadow-black/15 shadow-xl rounded-3xl flex items-center justify-center"
              >
                <BrandLogoOnly className={"h-32 opacity-50"} />
              </div>
              {/* Floating elements */}
              <Motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute -top-4 sm:-top-6 -right-4 sm:-right-6 bg-white p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-xl"
              >
                <div className="text-xs text-gray-600">ATS Score</div>
                <div className="text-xl sm:text-2xl font-bold text-green-600">
                  95%
                </div>
              </Motion.div>
              <Motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute -bottom-4 sm:-bottom-6 -left-4 sm:-left-6 bg-white p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-xl"
              >
                <div className="text-xs text-gray-600">Interviews</div>
                <div className="text-xl sm:text-2xl font-bold text-purple-600">
                  3x
                </div>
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
      className="group bg-gray-50 rounded-xl sm:rounded-2xl p-5 sm:p-6 shadow-black/15 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-purple-200"
    >
      <div
        className={`w-12 h-12 sm:w-14 sm:h-14 rounded-lg sm:rounded-xl bg-gradient-to-br ${colorClasses[color]} flex items-center justify-center text-white mb-3 sm:mb-4 group-hover:scale-110 transition-transform`}
      >
        {icon}
      </div>
      <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">
        {title}
      </h3>
      <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
        {description}
      </p>
    </Motion.div>
  );
}

// ==========================================
// STATS SECTION
// ==========================================
export function StatsSection({ stats }) {
  return (
    <section className="py-12 sm:py-16 bg-gradient-to-r from-purple-600 to-pink-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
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
              <div className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-1">
                {stat.value}
              </div>
              <div className="text-xs sm:text-sm text-white/90">
                {stat.label}
              </div>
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
      className="bg-white rounded-xl sm:rounded-2xl p-5 sm:p-6 shadow-black/15 shadow-lg hover:shadow-xl transition-shadow"
    >
      <div className="flex gap-1 mb-3 sm:mb-4">
        {[...Array(rating)].map((_, i) => (
          <Star
            key={i}
            className="w-4 h-4 sm:w-5 sm:h-5 fill-yellow-400 text-yellow-400"
          />
        ))}
      </div>
      <p className="text-sm sm:text-base text-gray-700 mb-5 sm:mb-6 leading-relaxed">
        &quot;{content}&quot;
      </p>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-sm sm:text-base">
          {name.charAt(0)}
        </div>
        <div>
          <div className="text-sm sm:text-base font-semibold text-gray-900">
            {name}
          </div>
          <div className="text-xs sm:text-sm text-gray-600">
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
      className={`relative rounded-xl sm:rounded-2xl p-6 sm:p-8 ${
        highlighted
          ? "bg-gradient-to-br from-purple-600 to-pink-600 text-white shadow-xl shadow-black/15 hover:shadow-xl sm:scale-105"
          : "bg-gradient-to-br from-purple-200 to-pink-200 border border-purple-300/30 text-gray-900 shadow-black/15 shadow-lg hover:shadow-xl"
      } transition-all`}
    >
      {highlighted && (
        <div className="absolute -top-3 sm:-top-4 left-1/2 transform -translate-x-1/2 bg-yellow-400 text-gray-900 px-3 sm:px-4 py-1 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap">
          Most Popular
        </div>
      )}

      <div className="text-center mb-6 sm:mb-8">
        <h3
          className={`text-xl sm:text-2xl font-bold mb-2 ${highlighted ? "text-white" : "text-gray-900"}`}
        >
          {name}
        </h3>
        <div className="flex items-baseline justify-center gap-1">
          <span className="text-3xl sm:text-4xl font-extrabold">{price}</span>
          <span
            className={`text-xs sm:text-sm ${highlighted ? "text-white/80" : "text-gray-600"}`}
          >
            /{period}
          </span>
        </div>
        <p
          className={`mt-2 text-xs sm:text-sm ${highlighted ? "text-white/90" : "text-gray-600"}`}
        >
          {description}
        </p>
      </div>

      <ul className="space-y-2.5 sm:space-y-3 mb-6 sm:mb-8">
        {features.map((feature, idx) => (
          <li key={idx} className="flex items-start gap-2 sm:gap-3">
            <Check
              className={`w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0 mt-0.5 ${highlighted ? "text-white" : "text-green-600"}`}
            />
            <span
              className={`text-xs sm:text-sm ${highlighted ? "text-white/95" : "text-gray-700"}`}
            >
              {feature}
            </span>
          </li>
        ))}
      </ul>

      <button
        onClick={onClick}
        className={`w-full py-2.5 sm:py-3 rounded-lg font-semibold text-sm sm:text-base transition-all ${
          highlighted
            ? "bg-white text-purple-600 hover:bg-gradient-to-br hover:from-pink-100 hover:to-pink-200"
            : "bg-purple-600 text-white hover:bg-gradient-to-br hover:from-purple-600 hover:to-purple-700"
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
        className="w-full px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between text-left hover:bg-gradient-to-b hover:from-gray-100 hover:to-gray-300 transition-all"
      >
        <span className="font-semibold text-sm sm:text-base text-gray-900 pr-4">
          {question}
        </span>
        <ChevronDown
          className={`w-5 h-5 text-gray-600 transition-transform flex-shrink-0 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>
      <Motion.div
        initial={false}
        animate={{ height: isOpen ? "auto" : 0 }}
        className="overflow-hidden"
      >
        <div className="px-4 sm:px-6 pb-3 sm:pb-4 text-sm sm:text-base text-gray-700 leading-relaxed">
          {answer}
        </div>
      </Motion.div>
    </Motion.div>
  );
}

// ==========================================
// CTA SECTION
// ==========================================
export function CTASection({ title, subtitle, primaryCTA, secondaryCTA }) {
  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-gradient-to-r from-purple-600 to-pink-600">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <Motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="space-y-4 sm:space-y-6"
        >
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-tight px-4">
            {title}
          </h2>
          <p className="text-base sm:text-lg lg:text-xl text-white/90 max-w-2xl mx-auto px-4">
            {subtitle}
          </p>

          <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-3 sm:gap-4 pt-4 sm:pt-6 px-4">
            <PrimaryButton
              onClick={primaryCTA.onClick}
              className="from-white to-white text-purple-600 hover:from-white hover:to-white max-w-fit"
              icon={primaryCTA.icon}
            >
              {primaryCTA.text}
            </PrimaryButton>

            {secondaryCTA && (
              <SecondaryButton
                onClick={secondaryCTA.onClick}
                hover={false}
                className="max-w-fit bg-transparent text-white rounded-xl border-white hover:border-white hover:bg-white hover:text-purple-600 transition-all"
              >
                {secondaryCTA.text}
              </SecondaryButton>
            )}
          </div>
        </Motion.div>
      </div>
    </section>
  );
}
