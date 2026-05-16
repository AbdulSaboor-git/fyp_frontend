// ==========================================
// HEADER COMPONENT
"use client";
import { ChevronDown, FileText, X, Menu, User, LogOut, Edit } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion as Motion } from "framer-motion";
import { logoutUser } from "@/lib/auth";
import { PrimaryButton } from "@/components/ui/components";
import BrandLogo from "../ui/logo";
import { useAuth } from "@/context/AuthProvider";

// ==========================================
export default function Header() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Tools", href: "/tools" },
    { label: "How It Works", href: "/how-it-works" },
    // { label: "Pricing", href: "/pricing" },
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
    <header className="sticky top-0 z-50 bg-purple-50/30 backdrop-blur-sm border-b shadow-black/10 shadow-md border-white">
      <nav className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <BrandLogo className="hidden md:flex" />
          <BrandLogo size="sm" className="md:hidden" />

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
            {loading ? (
              <div className="flex items-center gap-3 px-4 py-2">
                {/* avatar skeleton */}
                <div className="w-9 h-9 rounded-full skeleton" />

                {/* text skeleton */}
                <div className="hidden sm:flex flex-col gap-2">
                  <div className="h-3 w-24 rounded skeleton" />
                  <div className="h-3 w-32 rounded skeleton" />
                </div>
                {/* chevron skeleton */}
                <div className="w-4 h-4 rounded skeleton" />
              </div>
            ) : user ? (
              <div className="relative">
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors "
                >
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white font-semibold text-sm">
                    {user?.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        className="w-full h-full object-cover rounded-full"
                        alt="profile picture"
                      />
                    ) : (
                      <span className="text-sm">
                        {(user?.name || "U").charAt(0)}
                      </span>
                    )}
                  </div>

                  <div className="hidden sm:flex flex-col text-left">
                    <span className="text-sm text-gray-700 font-semibold">
                      {user?.name ?? "User"}
                    </span>
                    <span className="text-xs text-gray-500">
                      {user?.email ?? ""}
                    </span>
                  </div>

                  <ChevronDown
                    className={`w-4 h-4 text-gray-600 ${
                      profileDropdownOpen ? "-rotate-180" : ""
                    } transition-all duration-200`}
                  />
                </button>

                {profileDropdownOpen && (
                  <Motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className=" absolute right-0 mt-2 w-56 bg-white backdrop-blur-sm rounded-xl shadow-black/15 shadow-lg border border-gray-400/40 py-2"
                  >
                    {/* <button
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        router.push("/dashboard");
                      }}
                      className="w-full px-4 py-2 text-left hover:bg-gray-400/35 flex items-center gap-3 text-gray-700"
                    >
                      <User className="w-4 h-4" />
                      Dashboard
                    </button> */}
                    <button
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        router.push("/profile");
                      }}
                      className="w-full px-4 py-2 text-left hover:bg-gray-400/35 flex items-center gap-3 text-gray-700"
                    >
                      <User className="w-4 h-4" />
                      Profile
                    </button>
                    <div className="border-t border-gray-100 my-1" />
                    <button
                      onClick={logoutUser}
                      className="w-full px-4 py-2 text-left hover:bg-gray-400/35 flex items-center gap-3 text-red-600"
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
                <PrimaryButton
                  onClick={() => {
                    router.push("/register");
                  }}
                  className="py-2 max-w-fit"
                >
                  Get Started Free
                </PrimaryButton>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden relative text-gray-600 p-2 rounded-lg"
          >
            <X
              className={` absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-6 h-6 ${mobileMenuOpen ? "opacity-100" : "opacity-0 rotate-90 "} transition-all duration-300`}
            />
            <Menu
              className={` absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-6 h-6 ${!mobileMenuOpen ? "opacity-100 " : "opacity-0 -rotate-90 "} transition-all duration-300`}
            />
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
              {user && (
                <div
                  className="flex flex-col gap-1 text-center items-center justify-center"
                  onClick={() => {
                    router.push("/profile");
                  }}
                >
                  <div className="w-14 h-14 relative rounded-full bg-gradient-to-br from-purple-600 to-pink-600 text-gray-700 flex items-center justify-center font-semibold text-sm">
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
                    )}
                     <div className="absolute p-1 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 text-white -right-0.5 -bottom-0.5">
                    <Edit size={12}/>
                  </div>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm text-gray-700  font-medium">
                      {user?.name ?? "User"}
                    </span>
                    <span className="text-xs text-gray-500">
                      {user?.email ?? ""}
                    </span>
                  </div>
                
                </div>
              )}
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
                  {/* <button
                    onClick={() => {
                      router.push("/dashboard");
                      setMobileMenuOpen(false);
                    }}
                    className="px-4 py-2 text-left text-gray-700 hover:bg-gray-50 rounded-lg"
                  >
                    Dashboard
                  </button> */}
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
                  <PrimaryButton
                    onClick={() => {
                      router.push("/register");
                      setMobileMenuOpen(false);
                    }}
                    className="py-2"
                  >
                    Get Started Free
                  </PrimaryButton>
                </>
              )}
            </div>
          </Motion.div>
        )}
      </nav>
    </header>
  );
}
