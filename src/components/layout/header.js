"use client";

import { ChevronDown, X, Menu, User, LogOut, Edit } from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion as Motion } from "framer-motion";
import { logoutUser } from "@/lib/auth";
import { buildAuthUrl } from "@/lib/redirect";
import { PrimaryButton } from "@/components/ui/components";
import BrandLogo from "../ui/logo";
import { useAuth } from "@/context/AuthProvider";

export default function Header() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Tools", href: "/tools" },
    { label: "How It Works", href: "/how-it-works" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ];

  // Automatically close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setProfileDropdownOpen(false);
  }, [pathname]);

  // Close desktop profile dropdown on outside click or Escape
  useEffect(() => {
    function handleClick(e) {
      if (!e.target?.closest?.(".profile-dropdown")) {
        setProfileDropdownOpen(false);
      }
    }
    function handleKeyDown(e) {
      if (e.key === "Escape") {
        setProfileDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    }
    document.addEventListener("click", handleClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("click", handleClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const isActive = (href) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname?.startsWith(`${href}/`);
  };

  const navigate = (href) => {
    setMobileMenuOpen(false);
    setProfileDropdownOpen(false);
    router.push(href);
  };

  const handleLogout = async () => {
    setMobileMenuOpen(false);
    setProfileDropdownOpen(false);
    await logoutUser();
  };

  return (
    <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-gray-200/80 shadow-xs">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5">
        <div className="flex items-center justify-between">
          {/* Clickable Brand Logo */}
          <button
            type="button"
            onClick={() => navigate("/")}
            aria-label="Resume AI Home"
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 rounded-xl"
          >
            <span className="hidden md:inline-flex">
              <BrandLogo />
            </span>
            <span className="inline-flex md:hidden">
              <BrandLogo  size="sm" />
            </span>
          </button>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-7">
            {navLinks.map((link) => (
              <button
                key={link.href}
                type="button"
                onClick={() => navigate(link.href)}
                className={`text-sm font-medium transition-colors ${
                  isActive(link.href)
                    ? "text-purple-600 font-semibold"
                    : "text-gray-700 hover:text-purple-600"
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* Desktop Auth Controls */}
          <div className="hidden lg:flex items-center gap-3">
            {loading ? (
              <div className="flex items-center gap-3 px-3 py-1.5">
                <div className="w-9 h-9 rounded-full skeleton" />
                <div className="flex flex-col gap-1.5">
                  <div className="h-3 w-20 rounded skeleton" />
                  <div className="h-2.5 w-28 rounded skeleton" />
                </div>
              </div>
            ) : user ? (
              <div className="relative profile-dropdown">
                <button
                  type="button"
                  onClick={() => setProfileDropdownOpen((v) => !v)}
                  aria-expanded={profileDropdownOpen}
                  className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl hover:bg-gray-100 transition-colors"
                >
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white font-semibold text-sm overflow-hidden">
                    {user?.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        className="w-full h-full object-cover"
                        alt="Profile"
                      />
                    ) : (
                      <span>{(user?.name || "U").charAt(0).toUpperCase()}</span>
                    )}
                  </div>

                  <div className="flex flex-col text-left max-w-[160px]">
                    <span className="text-sm text-gray-800 font-semibold truncate">
                      {user?.name ?? "User"}
                    </span>
                    <span className="text-xs text-gray-500 truncate">
                      {user?.email ?? ""}
                    </span>
                  </div>

                  <ChevronDown
                    className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${
                      profileDropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {profileDropdownOpen && (
                    <Motion.div
                      initial={{ opacity: 0, y: -8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.97 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-200 py-1.5 z-50"
                    >
                      <button
                        type="button"
                        onClick={() => navigate("/profile")}
                        className="w-full px-4 py-2.5 text-sm text-left hover:bg-gray-50 flex items-center gap-3 text-gray-700 font-medium"
                      >
                        <User className="w-4 h-4 text-gray-500" />
                        Profile &amp; Settings
                      </button>
                      <div className="border-t border-gray-100 my-1" />
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full px-4 py-2.5 text-sm text-left hover:bg-red-50 flex items-center gap-3 text-red-600 font-medium"
                      >
                        <LogOut className="w-4 h-4" />
                        Log Out
                      </button>
                    </Motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => navigate(buildAuthUrl("/login"))}
                  className="px-4 py-2 text-sm text-gray-700 font-semibold hover:text-purple-600 transition-colors"
                >
                  Log In
                </button>
                <PrimaryButton
                  onClick={() => navigate(buildAuthUrl("/register"))}
                  className="py-2 px-4 text-sm max-w-fit"
                >
                  Get Started Free
                </PrimaryButton>
              </>
            )}
          </div>

          {/* Mobile Menu Button (proper 40x40 touch target) */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden relative w-10 h-10 flex items-center justify-center text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
          >
            <X
              className={`absolute w-5 h-5 transition-all duration-200 ${
                mobileMenuOpen ? "opacity-100 rotate-0 scale-100" : "opacity-0 rotate-90 scale-75"
              }`}
            />
            <Menu
              className={`absolute w-5 h-5 transition-all duration-200 ${
                !mobileMenuOpen ? "opacity-100 rotate-0 scale-100" : "opacity-0 -rotate-90 scale-75"
              }`}
            />
          </button>
        </div>

        {/* Mobile Menu with smooth AnimatePresence open & close */}
        <AnimatePresence initial={false}>
          {mobileMenuOpen && (
            <Motion.div
              key="mobile-nav"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: "easeInOut" }}
              className="lg:hidden overflow-hidden"
            >
              <div className="mt-3 pb-3 border-t border-gray-100 pt-3 flex flex-col gap-1">
                {user && (
                  <button
                    type="button"
                    onClick={() => navigate("/profile")}
                    className="flex items-center gap-3 p-3 mb-2 rounded-xl bg-purple-50/70 hover:bg-purple-50 border border-purple-100 text-left transition-colors"
                  >
                    <div className="w-11 h-11 relative rounded-full bg-gradient-to-br from-purple-600 to-pink-600 text-white flex items-center justify-center font-semibold text-base shrink-0">
                      {user?.avatarUrl ? (
                        <img
                          src={user.avatarUrl}
                          className="w-full h-full object-cover rounded-full"
                          alt="Profile"
                        />
                      ) : (
                        <span>{(user?.name || "U").charAt(0).toUpperCase()}</span>
                      )}
                      <span className="absolute p-1 rounded-full bg-purple-600 text-white -right-0.5 -bottom-0.5 border border-white">
                        <Edit size={10} />
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-gray-900 font-semibold truncate">
                        {user?.name ?? "User"}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {user?.email ?? ""}
                      </p>
                    </div>
                  </button>
                )}

                {navLinks.map((link) => (
                  <button
                    key={link.href}
                    type="button"
                    onClick={() => navigate(link.href)}
                    className={`px-3.5 py-2.5 text-sm text-left rounded-xl font-medium transition-colors ${
                      isActive(link.href)
                        ? "bg-purple-50 text-purple-700 font-semibold"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {link.label}
                  </button>
                ))}

                <div className="border-t border-gray-100 my-1.5" />

                {user ? (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="px-3.5 py-2.5 text-sm text-left text-red-600 hover:bg-red-50 rounded-xl font-medium flex items-center gap-2.5"
                  >
                    <LogOut className="w-4 h-4" />
                    Log Out
                  </button>
                ) : (
                  <div className="flex flex-col gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => navigate(buildAuthUrl("/login"))}
                      className="w-full px-4 py-2.5 text-sm text-center text-gray-700 font-semibold border border-gray-200 hover:bg-gray-50 rounded-xl transition-colors"
                    >
                      Log In
                    </button>
                    <PrimaryButton
                      onClick={() => navigate(buildAuthUrl("/register"))}
                      className="py-2.5 text-sm"
                    >
                      Get Started Free
                    </PrimaryButton>
                  </div>
                )}
              </div>
            </Motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}