"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { getUserProfileFromLocalStorage } from "@/lib/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, _setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // wrapper that syncs localStorage
  const setUser = (newUser) => {
    _setUser(newUser);

    if (newUser) {
      localStorage.setItem("resumeai-userProfile", JSON.stringify(newUser));
    } else {
      localStorage.removeItem("resumeai-userProfile");
    }
  };

  useEffect(() => {
    let mounted = true;

    getUserProfileFromLocalStorage().then((profile) => {
      if (mounted) {
        _setUser(profile || null);
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
