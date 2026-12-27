"use client";

import { useEffect } from "react";

let _lockCount = 0;
let _prevOverflow = "";

/**
 * Locks background page scrolling while a modal or drawer is open,
 * safely supporting stacked modals and optional Escape-key dismissal.
 */
export function useBodyScrollLock(isOpen = true, onClose = null) {
  useEffect(() => {
    if (!isOpen || typeof document === "undefined") return;

    if (_lockCount === 0) {
      _prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }
    _lockCount += 1;

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && typeof onClose === "function") {
        onClose();
      }
    };

    if (typeof onClose === "function") {
      window.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      if (typeof onClose === "function") {
        window.removeEventListener("keydown", handleKeyDown);
      }
      _lockCount = Math.max(0, _lockCount - 1);
      if (_lockCount === 0) {
        document.body.style.overflow = _prevOverflow || "";
      }
    };
  }, [isOpen, onClose]);
}
