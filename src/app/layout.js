import "./globals.css";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Script from "next/script";
import { AuthProvider } from "@/context/AuthProvider";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import PwaRegister from "@/components/PwaRegister";

export const metadata = {
  title: {
    default: "Resume AI — AI Resume Optimizer & Career Toolkit",
    template: "%s | Resume AI",
  },
  description:
    "Build, parse, score, and optimize ATS-friendly resumes, cover letters, skill gap reports, and interview prep with AI.",
  applicationName: "Resume AI",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Resume AI",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/logo.svg", type: "image/svg+xml" },
      { url: "/icons/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/icons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    title: "Resume AI — AI Resume Optimizer & Career Toolkit",
    description:
      "Build, parse, score, and optimize ATS-friendly resumes with AI.",
    type: "website",
    siteName: "Resume AI",
  },
};

export const viewport = {
  themeColor: "#7c3aed",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-white text-gray-900 antialiased" suppressHydrationWarning>
        <Script
          src="https://accounts.google.com/gsi/client"
          strategy="afterInteractive"
        />

        <PwaRegister />

        <AuthProvider>
          <Header />
          {children}
          <Footer />
        </AuthProvider>

        <ToastContainer
          position="top-center"
          autoClose={3500}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          draggable
          draggableDirection="x"
          draggablePercent={30}
          pauseOnHover={false}
          pauseOnFocusLoss={false}
          limit={3}
          closeButton={false}
          theme="light"
        />
      </body>
    </html>
  );
}
