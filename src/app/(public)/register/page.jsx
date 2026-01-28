"use client";
import { apiFetch } from "@/lib/api";
import { useState } from "react";
import { motion as Motion } from "framer-motion";
import { toast } from "react-toastify";
import { IoEye, IoEyeOff } from "react-icons/io5";
import { useRouter } from "next/navigation";

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    if (form.password !== form.confirmPassword) {
      toast.error("Passwords do not match. Please try again.");
      return;
    }

    setLoading(true);
    try {
      const res = await apiFetch("/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
        }),
      });
      const data = await res.json();

      if (res.ok) {
        setForm({ name: "", email: "", password: "", confirmPassword: "" });
        setTimeout(() => {
          router.replace("/account-created?success=true");
        }, 50);
      } else {
        toast.error(data.message || data.error || "Failed to sign up.");
      }
    } catch {
      toast.error("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-fixed bg-contain sm:bg-cover sm:bg-center "
      style={{ backgroundImage: "url('/images/bg.jpg')" }}
    >
      <Motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-sm sm:max-w-md md:max-w-lg bg-white/90 backdrop-blur-xl rounded-3xl shadow shadow-purple-300 p-6 sm:p-8 md:p-10"
      >
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 text-center">
          Create an Account
        </h1>
        <p className="text-gray-500 text-center mt-1 sm:mt-2 mb-6 sm:mb-8 text-sm sm:text-base">
          Join us today — it only takes a few moments.
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Full Name */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Full Name
            </label>
            <input
              type="text"
              id="name"
              autoComplete="name"
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value.trim() })
              }
              className="w-full px-4 py-2.5 sm:py-3 text-sm rounded-xl border border-gray-300 focus:ring-2 focus:ring-purple-200 focus:border-purple-600 outline-none"
              placeholder="Your full name"
              required
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Email Address
            </label>
            <input
              type="email"
              id="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) =>
                setForm({ ...form, email: e.target.value.trim() })
              }
              className="w-full px-4 py-2.5 sm:py-3 text-sm rounded-xl border border-gray-300 focus:ring-2 focus:ring-purple-200 focus:border-purple-600 outline-none"
              placeholder="you@example.com"
              required
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full px-4 py-2.5 sm:py-3 text-sm rounded-xl border border-gray-300 focus:ring-2 focus:ring-purple-200 focus:border-purple-600 outline-none pr-10"
                placeholder="Choose a strong password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                aria-label={showPassword ? "Hide password" : "Show password"}
                hidden={!form.password}
              >
                {showPassword ? <IoEyeOff size={18} /> : <IoEye size={18} />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Confirm Password
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                id="confirmPassword"
                value={form.confirmPassword}
                onChange={(e) =>
                  setForm({ ...form, confirmPassword: e.target.value })
                }
                className="w-full px-4 py-2.5 sm:py-3 text-sm rounded-xl border border-gray-300 focus:ring-2 focus:ring-purple-200 focus:border-purple-600 outline-none pr-10"
                placeholder="Re-enter your password"
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                aria-label={
                  showConfirmPassword ? "Hide password" : "Show password"
                }
                hidden={!form.confirmPassword}
              >
                {showConfirmPassword ? (
                  <IoEyeOff size={18} />
                ) : (
                  <IoEye size={18} />
                )}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <Motion.button
            whileHover={{ scale: loading ? 1 : 1.03 }}
            whileTap={{ scale: loading ? 1 : 0.97 }}
            type="submit"
            disabled={loading}
            className={`w-full py-2.5 sm:py-3 mt-2 sm:mt-4 rounded-xl text-white font-semibold text-sm sm:text-base transition-all duration-200 ${
              loading
                ? "bg-purple-400 cursor-not-allowed"
                : "bg-purple-700 hover:bg-purple-800 shadow-md hover:shadow-lg"
            }`}
          >
            {loading ? "Creating Account..." : "Register"}
          </Motion.button>
        </form>

        <p className="text-center text-gray-600 text-sm mt-4 sm:mt-6">
          Already have an account?{" "}
          <a
            href="/login"
            className="text-purple-700 font-semibold hover:underline"
          >
            Log in here
          </a>
        </p>
      </Motion.div>
    </div>
  );
}
