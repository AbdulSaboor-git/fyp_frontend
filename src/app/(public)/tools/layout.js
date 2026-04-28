"use client";

// =============================================================================
// src/app/(public)/tools/layout.js
//
// Layout for the public /tools route group.
// Tools are accessible without auth — guests get 5 uses per tool.
// This layout simply renders children (Header/Footer come from root layout).
// =============================================================================

export default function PublicToolsLayout({ children }) {
  return <>{children}</>;
}
