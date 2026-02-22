"use client";

import React, { useState, useEffect } from "react";
import { motion as Motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  Hero,
  FeatureCard,
  StatsSection,
  CTASection,
  TestimonialCard,
  PricingCard,
  FAQItem,
} from "@/components/ui/landing_components";
import {
  FileText,
  Sparkles,
  Target,
  Zap,
  TrendingUp,
  CheckCircle2,
  ArrowRight,
  Users,
  Award,
  Clock,
} from "lucide-react";
import { getUserProfileFromLocalStorage } from "@/lib/auth";
import LoadingPage from "./loading";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";

export default function LandingPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);

  useEffect(() => {
    const u = getUserProfileFromLocalStorage();
    u.then((profile) => {
      if (profile) {
        setUser(profile);
        setLoadingUser(false);
      } else {
        setUser(null);
        setLoadingUser(false);
      }
    });
  }, []);

  const features = [
    {
      icon: <Sparkles className="w-6 h-6" />,
      title: "AI-Powered Optimization",
      description:
        "Our advanced AI analyzes your resume and provides intelligent suggestions to improve content, structure, and keyword optimization.",
      color: "purple",
    },
    {
      icon: <Target className="w-6 h-6" />,
      title: "ATS Score Checker",
      description:
        "Get instant ATS compatibility scores and recommendations to ensure your resume passes Applicant Tracking Systems.",
      color: "blue",
    },
    {
      icon: <FileText className="w-6 h-6" />,
      title: "Resume Builder",
      description:
        "Create professional resumes from scratch with our intuitive builder. Choose from multiple templates and customize every detail.",
      color: "green",
    },
    {
      icon: <Zap className="w-6 h-6" />,
      title: "Job Matching",
      description:
        "Upload your resume and discover relevant job opportunities tailored to your skills, experience, and career goals.",
      color: "orange",
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: "Skill Gap Analysis",
      description:
        "Identify missing skills and get personalized recommendations to strengthen your profile for target positions.",
      color: "pink",
    },
    {
      icon: <CheckCircle2 className="w-6 h-6" />,
      title: "Multi-Format Export",
      description:
        "Download your optimized resume in PDF, DOCX, or ATS-friendly formats. Compatible with all major job platforms.",
      color: "indigo",
    },
  ];

  const stats = [
    { label: "Resumes Optimized", value: "50,000+", icon: <FileText /> },
    { label: "Job Matches Found", value: "25,000+", icon: <Target /> },
    { label: "Active Users", value: "10,000+", icon: <Users /> },
    { label: "Success Rate", value: "94%", icon: <Award /> },
  ];

  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "Software Engineer",
      company: "Google",
      image: "/avatars/sarah.jpg",
      content:
        "Resume AI helped me land my dream job at Google! The ATS optimization feature was a game-changer. My resume went from 60% to 95% compatibility.",
      rating: 5,
    },
    {
      name: "Michael Chen",
      role: "Product Manager",
      company: "Amazon",
      image: "/avatars/michael.jpg",
      content:
        "The AI suggestions were spot-on. I got 3x more interview calls after using Resume AI. Highly recommend for anyone serious about their career.",
      rating: 5,
    },
    {
      name: "Emily Rodriguez",
      role: "Marketing Director",
      company: "Meta",
      image: "/avatars/emily.jpg",
      content:
        "Building my resume was so easy with their templates. The job matching feature connected me with opportunities I wouldn't have found otherwise.",
      rating: 5,
    },
  ];

  const pricingPlans = [
    {
      name: "Free",
      price: "$0",
      period: "forever",
      description: "Perfect for getting started",
      features: [
        "1 resume optimization per month",
        "Basic ATS score check",
        "3 resume templates",
        "Export to PDF",
        "Job search (limited)",
      ],
      cta: "Get Started Free",
      highlighted: false,
      onClick: () => router.push("/register"),
    },
    {
      name: "Pro",
      price: "$19",
      period: "per month",
      description: "For serious job seekers",
      features: [
        "Unlimited resume optimizations",
        "Advanced ATS analysis",
        "20+ premium templates",
        "All export formats",
        "Unlimited job matching",
        "Skill gap analysis",
        "Priority support",
      ],
      cta: "Start Free Trial",
      highlighted: true,
      onClick: () => router.push("/pricing"),
    },
    {
      name: "Enterprise",
      price: "Custom",
      period: "contact us",
      description: "For teams and organizations",
      features: [
        "Everything in Pro",
        "Team collaboration",
        "Custom templates",
        "API access",
        "Dedicated account manager",
        "SSO integration",
        "Custom integrations",
      ],
      cta: "Contact Sales",
      highlighted: false,
      onClick: () => router.push("/contact"),
    },
  ];

  const faqs = [
    {
      question: "How does the AI resume optimization work?",
      answer:
        "Our AI analyzes your resume content, structure, and formatting. It compares your resume against thousands of successful resumes in your industry and provides specific recommendations for improvement, including keyword optimization, content suggestions, and formatting fixes.",
    },
    {
      question: "What is an ATS score and why does it matter?",
      answer:
        "ATS (Applicant Tracking System) score indicates how well your resume will perform when scanned by automated systems used by 90% of companies. A higher score means your resume is more likely to reach human recruiters. Our tool helps you achieve 90%+ ATS compatibility.",
    },
    {
      question: "Can I build a resume from scratch?",
      answer:
        "Yes! Our resume builder lets you create professional resumes from scratch. Choose from 20+ ATS-friendly templates, input your information, and customize every section. You can also upload an existing resume and edit it using our builder.",
    },
    {
      question: "How does job matching work?",
      answer:
        "Upload your resume or use one you've created, and our AI analyzes your skills, experience, and preferences. It then matches you with relevant job opportunities from our partner platforms and provides a compatibility score for each position.",
    },
    {
      question: "What file formats can I upload and download?",
      answer:
        "You can upload resumes in PDF, DOC, or DOCX format. You can download your optimized resume in PDF (standard or ATS-optimized), DOCX, or plain text format for maximum compatibility with job application systems.",
    },
    {
      question: "Is my data secure and private?",
      answer:
        "Absolutely. We use bank-level encryption (AES-256) to protect your data. Your resumes and personal information are never shared with third parties without your explicit consent. You can delete your data anytime.",
    },
  ];

  const howItWorks = [
    {
      step: "1",
      title: "Upload Your Resume",
      description:
        "Upload your existing resume in PDF, DOC, or DOCX format, or start building a new one from scratch.",
      icon: <FileText className="w-8 h-8" />,
    },
    {
      step: "2",
      title: "AI Analysis",
      description:
        "Our AI analyzes your resume for ATS compatibility, content quality, keywords, and formatting. Get instant feedback.",
      icon: <Sparkles className="w-8 h-8" />,
    },
    {
      step: "3",
      title: "Optimize & Improve",
      description:
        "Review AI suggestions and apply improvements with one click. Tailor your resume for specific job descriptions.",
      icon: <TrendingUp className="w-8 h-8" />,
    },
    {
      step: "4",
      title: "Find Jobs & Apply",
      description:
        "Use your optimized resume to find matching job opportunities. Export in any format and start applying confidently.",
      icon: <Target className="w-8 h-8" />,
    },
  ];

  if (loadingUser) {
    return <LoadingPage />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
      {/* HEADER */}
      <Header user={user} />

      {/* HERO SECTION */}
      <Hero
        title={
          <>
            Land Your Dream Job with{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">
              AI-Powered
            </span>{" "}
            Resume Optimization
          </>
        }
        subtitle="Transform your resume in minutes. Get past ATS systems, impress recruiters, and land 3x more interviews with our intelligent resume optimizer."
        primaryCTA={{
          text: "Optimize Your Resume Free",
          onClick: () => router.push(user ? "/optimize-resume" : "/register"),
          icon: <Sparkles className="w-5 h-5" />,
        }}
        secondaryCTA={{
          text: "See How It Works",
          onClick: () =>
            document.getElementById("how-it-works")?.scrollIntoView({
              behavior: "smooth",
            }),
        }}
        image="/hero-resume.png"
        stats={[
          { label: "Success Rate", value: "94%" },
          { label: "Avg. ATS Score Increase", value: "+35%" },
          { label: "Time Saved", value: "2 hours" },
        ]}
      />

      {/* STATS SECTION */}
      <StatsSection stats={stats} />

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-12 sm:py-16 lg:py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <Motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12 sm:mb-16"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3 sm:mb-4 px-4">
              How It Works
            </h2>
            <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto px-4">
              Get your resume optimized in 4 simple steps
            </p>
          </Motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {howItWorks.map((item, idx) => (
              <Motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="relative"
              >
                <div className="bg-white rounded-xl sm:rounded-2xl p-5 sm:p-6 shadow-black/15 shadow-lg  hover:shadow-xl transition-shadow">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg sm:rounded-xl flex items-center justify-center text-white mb-3 sm:mb-4">
                    {item.icon}
                  </div>
                  <div className="absolute -top-2 sm:-top-3 -right-2 sm:-right-3 w-8 h-8 sm:w-10 sm:h-10 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold text-base sm:text-lg shadow-lg">
                    {item.step}
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm sm:text-base text-gray-600">
                    {item.description}
                  </p>
                </div>
              </Motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="py-12 sm:py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <Motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12 sm:mb-16"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3 sm:mb-4 px-4">
              Powerful Features to Boost Your Career
            </h2>
            <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto px-4">
              Everything you need to create, optimize, and land your next job
            </p>
          </Motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {features.map((feature, idx) => (
              <FeatureCard key={idx} {...feature} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-12 sm:py-16 lg:py-20 bg-gradient-to-br from-purple-50 to-pink-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <Motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12 sm:mb-16"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3 sm:mb-4 px-4">
              Trusted by Thousands of Job Seekers
            </h2>
            <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto px-4">
              See what our users have to say about their success stories
            </p>
          </Motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {testimonials.map((testimonial, idx) => (
              <TestimonialCard key={idx} {...testimonial} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="py-12 sm:py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <Motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12 sm:mb-16"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3 sm:mb-4 px-4">
              Simple, Transparent Pricing
            </h2>
            <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto px-4">
              Choose the plan that works best for you. No hidden fees.
            </p>
          </Motion.div>

          <div className="grid md:grid-cols-3 gap-6 sm:gap-8 max-w-6xl mx-auto">
            {pricingPlans.map((plan, idx) => (
              <PricingCard key={idx} {...plan} index={idx} />
            ))}
          </div>

          <Motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mt-8 sm:mt-12 px-4"
          >
            <p className="text-sm sm:text-base text-gray-600">
              All plans include a 14-day free trial. No credit card required.
            </p>
          </Motion.div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-12 sm:py-16 lg:py-20 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <Motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12 sm:mb-16"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3 sm:mb-4 px-4">
              Frequently Asked Questions
            </h2>
            <p className="text-lg sm:text-xl text-gray-600 px-4">
              Everything you need to know about Resume AI
            </p>
          </Motion.div>

          <div className="space-y-3 sm:space-y-4">
            {faqs.map((faq, idx) => (
              <FAQItem key={idx} {...faq} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <CTASection
        title="Ready to Land Your Dream Job?"
        subtitle="Join thousands of successful job seekers who transformed their careers with Resume AI"
        primaryCTA={{
          text: "Start Optimizing Free",
          onClick: () => router.push(user ? "/optimize-resume" : "/register"),
          icon: <ArrowRight className="w-5 h-5" />,
        }}
        secondaryCTA={{
          text: "View Pricing",
          onClick: () => router.push("/pricing"),
        }}
      />

      {/* FOOTER */}
      <Footer />
    </div>
  );
}
