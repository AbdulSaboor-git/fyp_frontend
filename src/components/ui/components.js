"use client";

import { AnimatePresence, motion as Motion } from "framer-motion";
import { ArrowLeft, ChevronRight, FileText, X } from "lucide-react";
import Loader from "../loader";
import BrandLogo from "./logo";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";

// ==========================================
// AUTH LAYOUT WRAPPER
// ==========================================
export function AuthLayout({ children, showLogo = false }) {
  return (
    <div className="min-h-[calc(100vh-4.5rem)] flex flex-col items-center justify-center px-4 py-10 sm:px-6 lg:px-8 bg-[#fafafa] relative overflow-hidden">
      {/* Subtle ambient brand glow matching main pages */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[560px] h-[320px] rounded-full bg-gradient-to-r from-purple-200/45 via-pink-200/35 to-violet-200/45 blur-3xl"
      />

      <div className="relative z-10 w-full max-w-md space-y-6">
        {showLogo && (
          <div className="flex justify-center">
            <BrandLogo size="md" />
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

// ==========================================
// AUTH CARD
// ==========================================
export function AuthCard({ children, className = "" }) {
  return (
    <Motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={`bg-white text-gray-900 rounded-2xl shadow-sm border border-gray-200/90 ${className}`}
    >
      {children}
    </Motion.div>
  );
}

// ==========================================
// AUTH HEADER
// ==========================================
export function AuthHeader({ title, subtitle, icon = null, className = "" }) {
  return (
    <div className={`text-center mb-8 ${className}`}>
      {icon && (
        <Motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, type: "spring" }}
          className="flex justify-center mb-4"
        >
          {icon}
        </Motion.div>
      )}
      <h2 className="text-3xl font-extrabold text-gray-900 mb-2">{title}</h2>
      {subtitle && (
        <div className="text-gray-600 text-sm sm:text-base">{subtitle}</div>
      )}
    </div>
  );
}

// ==========================================
// INPUT FIELD
// ==========================================
export function InputField({
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  required = false,
  disabled = false,
  icon = null,
  error = null,
  autoComplete = "",
  id = "",
  variant = "default",
}) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-gray-700 font-semibold mb-1 text-sm">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
            {icon}
          </div>
        )}
        <input
          type={type}
          id={id}
          value={value || ""}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          autoComplete={autoComplete}
          spellCheck="false"
          className={`w-full px-4 ${icon ? "pl-12" : ""} py-3 border-2 text-sm rounded-xl transition-all outline-none bg-white text-gray-900 placeholder:text-gray-400 ${
            error
              ? "border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-100"
              : "border-purple-600/20 focus:border-purple-500 focus:ring-2 focus:ring-purple-50"
          } ${disabled ? "bg-gray-100 cursor-not-allowed" : "bg-white"} 
          ${variant === "secondary" ? "border-[1px] focus:ring-2 focus:ring-white" : ""}`}
        />
      </div>
      {error && (
        <Motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-red-500 text-xs mt-1"
        >
          {error}
        </Motion.p>
      )}
    </div>
  );
}

// -----------------
// Textarea
// -----------------
export function TextareaField({
  label,
  value,
  onChange,
  placeholder,
  rows = 3,
  variant = "default",
}) {
  return (
    <div className="flex flex-col w-full">
      {label && (
        <label className="text-sm font-semibold text-gray-700 mb-1">
          {label}
        </label>
      )}
      <textarea
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || ""}
        rows={rows}
        className={`w-full px-4 py-3 text-sm text-gray-700 bg-white rounded-xl border-2 
        border-purple-600/20 scrollbar-hidden focus:border-purple-500 
        focus:ring-2 focus:ring-purple-100 outline-none resize-none transition-all duration-200 placeholder:text-gray-400
        ${variant === "secondary" ? "border-[1px] focus:ring-2 focus:ring-white" : ""}`}
      />
    </div>
  );
}

// ==========================================
// PASSWORD INPUT WITH TOGGLE
// ==========================================
export function PasswordInput({
  label,
  value,
  onChange,
  placeholder,
  required = false,
  disabled = false,
  showPassword,
  onTogglePassword,
  error = null,
  id = "",
  variant = "default",
}) {
  return (
    <div>
      {label && (
        <label className="block text-gray-700 font-semibold mb-1 text-sm">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          type={showPassword ? "text" : "password"}
          id={id}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          spellCheck="false"
          className={`w-full px-4 py-3 bg-white text-gray-900 placeholder:text-gray-400 text-sm rounded-xl border-2 pr-12 transition-all outline-none ${
            error
              ? "border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-100"
              : "border-purple-600/20 focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
          } ${disabled ? "bg-gray-100 cursor-not-allowed" : "bg-white"} 
          ${variant === "secondary" ? "border-[1px] focus:ring-2 focus:ring-white" : ""}`}
        />
        {value && (
          <button
            type="button"
            onClick={onTogglePassword}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
            tabIndex={-1}
          >
            {showPassword ? (
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                />
              </svg>
            ) : (
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                />
              </svg>
            )}
          </button>
        )}
      </div>
      {error && (
        <Motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-red-500 text-xs mt-1"
        >
          {error}
        </Motion.p>
      )}
    </div>
  );
}

// ==========================================
// PRIMARY BUTTON
// ==========================================
export function PrimaryButton({
  children,
  onClick,
  type = "button",
  disabled = false,
  loading = false,
  className = "",
  icon = null,
  shadow = true,
  hover = true,
}) {
  return (
    <Motion.button
      whileHover={!disabled && !loading && hover ? { scale: 1.02 } : {}}
      whileTap={!disabled && !loading ? { scale: 0.98 } : {}}
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`w-full px-6 py-3 rounded-xl font-semibold text-gray-50 text-sm md:text-base transition-all 
        ${!disabled && shadow && "shadow-md hover:shadow-lg"} ${
          disabled || loading
            ? "bg-purple-400 cursor-not-allowed"
            : "bg-purple-600 hover:bg-purple-700"
        } ${className}`}
    >
      {loading ? (
        <span className="flex items-center justify-center gap-2">
          {children}
          <Loader size="xs" type="bars" color="white" />
        </span>
      ) : icon ? (
        <div className="flex items-center justify-center gap-2">
          {icon}
          {children}
        </div>
      ) : (
        children
      )}
    </Motion.button>
  );
}

// ==========================================
// SECONDARY BUTTON
// ==========================================
export function SecondaryButton({
  children,
  onClick,
  type = "button",
  disabled = false,
  className = "",
  shadow = true,
  hover = true,
}) {
  return (
    <Motion.button
      whileHover={!disabled && hover ? { scale: 1.02 } : {}}
      whileTap={!disabled ? { scale: 0.98 } : {}}
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`w-full px-6 py-3 bg-gray-50 border-2 border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400/60 
        rounded-xl font-semibold transition-all text-sm md:text-base ${
          disabled ? "opacity-50 cursor-not-allowed" : ""
        } 
      ${!disabled && shadow && " shadow-md hover:shadow-lg "}
      ${className}`}
    >
      {children}
    </Motion.button>
  );
}

// ==========================================
// DIVIDER WITH TEXT
// ==========================================
export function Divider({ text = "or" }) {
  return (
    <div className="flex items-center justify-center my-6">
      <div className="flex-1 border-t border-gray-400" />
      <span className="px-4 text-gray-500 text-sm font-medium">{text}</span>
      <div className="flex-1 border-t border-gray-400" />
    </div>
  );
}

// ==========================================
// LINK TEXT
// ==========================================
export function LinkText({
  text,
  linkText,
  href,
  onClick = null,
  className = "",
}) {
  const handleClick = (e) => {
    if (onClick) {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <p className={`text-center text-gray-600 text-sm ${className}`}>
      {text}{" "}
      <a
        href={href}
        onClick={handleClick}
        className="text-purple-600 font-semibold hover:text-purple-700 hover:underline transition-colors"
      >
        {linkText}
      </a>
    </p>
  );
}

// ==========================================
// ALERT MESSAGE
// ==========================================
export function Alert({ type = "info", message, icon = null, onClose = null }) {
  const styles = {
    success: "bg-green-50 border-green-200 text-green-800",
    error: "bg-red-50 border-red-200 text-red-800",
    warning: "bg-yellow-50 border-yellow-200 text-yellow-800",
    info: "bg-blue-50 border-blue-200 text-blue-800",
  };

  return (
    <Motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex items-center gap-3 p-4 rounded-xl border-2 ${styles[type]}`}
    >
      {icon && <div className="flex-shrink-0">{icon}</div>}
      <p className="text-sm flex-1">{message}</p>
      {onClose && (
        <button
          onClick={onClose}
          className="flex-shrink-0 hover:opacity-70 transition-opacity"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      )}
    </Motion.div>
  );
}

// ==========================================
// GOOGLE SIGN IN BUTTON WRAPPER
// ==========================================
export function GoogleSignInButton({
  buttonRef,
  isReady,
  loadingText = "Loading Google...",
}) {
  if (!isReady) {
    return (
      <div className="w-full flex items-center justify-center py-3 text-gray-400 text-sm">
        <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
            fill="none"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
        {loadingText}
      </div>
    );
  }

  return (
    <div className="w-full flex justify-center min-h-[50px]">
      <div ref={buttonRef} />
    </div>
  );
}

// ==========================================
// ICON WRAPPER (for consistent icon styling)
// ==========================================
export function IconWrapper({ children, color = "purple", size = "md" }) {
  const colors = {
    purple: "bg-purple-100 text-purple-600",
    blue: "bg-blue-100 text-blue-600",
    green: "bg-green-100 text-green-600",
    red: "bg-red-100 text-red-600",
    yellow: "bg-yellow-100 text-yellow-600",
  };

  const sizes = {
    sm: "w-10 h-10",
    md: "w-14 h-14",
    lg: "w-16 h-16",
  };

  return (
    <div
      className={`${sizes[size]} ${colors[color]} rounded-full flex items-center justify-center`}
    >
      {children}
    </div>
  );
}

// ==========================================
// FORM CONTAINER
// ==========================================
export function FormContainer({ children, onSubmit, className = "" }) {
  return (
    <form onSubmit={onSubmit} className={`space-y-4 ${className}`}>
      {children}
    </form>
  );
}

// ==========================================
// CARD SECTION (for grouping related elements)
// ==========================================
export function CardSection({ children, className = "" }) {
  return <div className={`p-6 sm:p-8 md:p-10 ${className}`}>{children}</div>;
}

// ==========================================
// SUCCESS CHECK ANIMATION
// ==========================================
export function SuccessCheck({ size = 64 }) {
  return (
    <Motion.svg
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", duration: 0.5 }}
      className="text-green-500"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
    >
      <Motion.path
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </Motion.svg>
  );
}

// Base Modal Component
export function Modal({
  size = "md",
  isOpen,
  onClose,
  title,
  subtitle,
  children,
}) {
  useBodyScrollLock(Boolean(isOpen), onClose);

  const sizeClasses = {
    sm: "max-w-md",
    md: "max-w-2xl",
    lg: "max-w-4xl",
    xl: "max-w-6xl",
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <Motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <div
            onClick={onClose}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <Motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className={`bg-white text-gray-900 rounded-2xl shadow-2xl border border-gray-200 ${sizeClasses[size]} w-full max-h-[90vh] overflow-y-auto scrollbar-hidden`}
            >
              <div className="sticky top-0 bg-white border-b border-gray-100 z-10 px-6 py-4 space-y-2 flex flex-col ">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-gray-900">{title}</h3>
                  <button
                    onClick={onClose}
                    className="p-2 text-gray-700 hover:text-purple-600 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                {subtitle && (
                  <div className="text-sm text-gray-600">{subtitle}</div>
                )}
              </div>

              <div className="p-6">{children}</div>
            </Motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

export function BackButton({ onClick, className = "", returnTo = "" }) {
  return (
    <div className={`flex items-center justify-between ${className}`}>
      <button
        onClick={onClick}
        className="flex items-center gap-2 text-gray-600 hover:text-purple-600 transition-colors text-sm sm:text-base"
      >
        <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
        {returnTo == "Back" || returnTo == "back" || returnTo === "" ? (
          <span className="font-medium">Go Back</span>
        ) : (
          <span className="font-medium">Back to {returnTo}</span>
        )}
      </button>
    </div>
  );
}

export function PathTrack({ path = [], className = "" }) {
  if (!path || path.length === 0) return null;

  return (
    <nav
      className={`flex flex-wrap items-center gap-2 text-sm sm:text-base ${className}`}
    >
      {path.map((segment, index) => (
        <div key={index} className="flex items-center gap-1 cursor-default">
          {segment.onClick ? (
            <button
              onClick={segment.onClick}
              className="text-gray-600 hover:text-purple-600 font-medium transition-colors truncate max-w-xs"
            >
              {segment.label}
            </button>
          ) : (
            <span className="text-gray-600 font-medium truncate max-w-xs">
              {segment.label}
            </span>
          )}
          {index < path.length - 1 && (
            <span className="text-gray-400">{<ChevronRight size={18} />}</span>
          )}
        </div>
      ))}
    </nav>
  );
}

export function Toggle({
  checked = false,
  onChange,
  disabled = false,
  size = "md",
  label = "",
  labelPosition = "right",
  color = "purple",
  width = "",
  className = "",
}) {
  const sizes = {
    sm: {
      switch: "w-9 h-5",
      circle: "w-4 h-4",
      translateX: 16, // 4 units in pixels
    },
    md: {
      switch: "w-11 h-6",
      circle: "w-5 h-5",
      translateX: 20, // 5 units in pixels
    },
    lg: {
      switch: "w-14 h-7",
      circle: "w-6 h-6",
      translateX: 28, // 7 units in pixels
    },
  };

  const colors = {
    purple: "bg-purple-600",
    blue: "bg-blue-600",
    green: "bg-green-600",
    pink: "bg-pink-600",
    red: "bg-red-600",
    indigo: "bg-indigo-600",
  };

  const sizeConfig = sizes[size] || sizes.md;
  const activeColor = colors[color] || colors.purple;

  return (
    <div
      className={`flex items-center gap-3  ${width === "full" && "justify-between"} ${
        labelPosition === "left" ? "flex-row-reverse" : ""
      } ${className}`}
    >
      {label && (
        <label
          className={`text-sm font-semibold ${
            disabled ? "text-gray-400" : "text-gray-700"
          } cursor-pointer select-none`}
          onClick={() => !disabled && onChange(!checked)}
        >
          {label}
        </label>
      )}

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={`${sizeConfig.switch} relative rounded-full transition-colors duration-300 focus:outline-purple-400 focus:outline-offset-2 ${
          disabled
            ? "opacity-50 cursor-not-allowed"
            : "cursor-pointer focus:outline-purple-400"
        } ${checked ? activeColor : "bg-gray-300"}`}
      >
        <Motion.div
          animate={{
            x: checked ? sizeConfig.translateX : 2,
          }}
          transition={{
            type: "spring",
            stiffness: 500,
            damping: 30,
          }}
          className={`${sizeConfig.circle} absolute top-0.5 bg-white rounded-full shadow-md`}
        />
      </button>
    </div>
  );
}

// Alternative: Toggle with Icon
export function ToggleWithIcon({
  checked = false,
  onChange,
  disabled = false,
  size = "md",
  label = "",
  checkedIcon,
  uncheckedIcon,
  color = "purple",
  width = "",
  className = "",
}) {
  const sizes = {
    sm: {
      switch: "w-9 h-5",
      circle: "w-4 h-4",
      translateX: 16,
      icon: "w-2.5 h-2.5",
    },
    md: {
      switch: "w-11 h-6",
      circle: "w-5 h-5",
      translateX: 20,
      icon: "w-3 h-3",
    },
    lg: {
      switch: "w-14 h-7",
      circle: "w-6 h-6",
      translateX: 28,
      icon: "w-3.5 h-3.5",
    },
  };

  const colors = {
    purple: "bg-purple-600",
    blue: "bg-blue-600",
    green: "bg-green-600",
    pink: "bg-pink-600",
    red: "bg-red-600",
    indigo: "bg-indigo-600",
  };

  const sizeConfig = sizes[size] || sizes.md;
  const activeColor = colors[color] || colors.purple;

  return (
    <div
      className={`flex items-center gap-3 ${width === "full" && "justify-between"} ${className}`}
    >
      {label && (
        <label
          className={`text-sm font-semibold ${
            disabled ? "text-gray-400" : "text-gray-700"
          } cursor-pointer select-none`}
          onClick={() => !disabled && onChange(!checked)}
        >
          {label}
        </label>
      )}

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={`${sizeConfig.switch} relative rounded-full transition-colors duration-300 focus:outline-purple-400 focus:outline-offset-2 ${
          disabled
            ? "opacity-50 cursor-not-allowed"
            : "cursor-pointer focus:outline-purple-400"
        } ${checked ? activeColor : "bg-gray-300"}`}
      >
        <Motion.div
          animate={{
            x: checked ? sizeConfig.translateX : 2,
          }}
          transition={{
            type: "spring",
            stiffness: 500,
            damping: 30,
          }}
          className={`${sizeConfig.circle} absolute top-0.5 bg-white rounded-full shadow-md flex items-center justify-center`}
        >
          {checked && checkedIcon && (
            <span className={`${sizeConfig.icon} text-gray-700`}>
              {checkedIcon}
            </span>
          )}
          {!checked && uncheckedIcon && (
            <span className={`${sizeConfig.icon} text-gray-700`}>
              {uncheckedIcon}
            </span>
          )}
        </Motion.div>
      </button>
    </div>
  );
}

// Action Button Component
export function ActionButton({
  icon: Icon,
  label,
  onClick,
  variant = "default",
}) {
  const variants = {
    default:
      "bg-gray-50 hover:bg-purple-200/90 text-gray-700 hover:text-purple-600",
    danger: "bg-red-50 hover:bg-red-300/40 text-red-600 hover:text-red-700",
  };

  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl transition-all font-medium text-sm sm:text-base ${variants[variant]}`}
    >
      <Icon className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
      <span className="truncate">{label}</span>
    </button>
  );
}
