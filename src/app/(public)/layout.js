"use client";

// =============================================================================
// src/app/(public)/layout.js
//
// Layout for all public pages: login, register, forgot-password, etc.
// AND public tools (/tools/*).
//
// Auth pages redirect logged-in users to home.
// Tool pages must NOT redirect — guests and logged-in users both access them.
//
// Redirection is handled per auth-page (login/register) using useAuth,
// not at layout level, so tools remain universally accessible.
// =============================================================================

export default function PublicLayout({ children }) {
  return <main>{children}</main>;
}
