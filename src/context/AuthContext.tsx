import React, { createContext, useContext, useState, useEffect } from "react";
import { User, SiteSettings } from "../types";
import { api } from "../lib/api";
import {
  auth,
  googleProvider,
  facebookProvider,
  signInWithPopup,
  signOut as fbSignOut,
  onAuthStateChanged,
} from "../lib/firebase";

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  siteSettings: SiteSettings | null;
  login: (token: string, user: User) => void;
  loginWithGoogle: () => Promise<User>;
  loginWithFacebook: () => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  refreshSiteSettings: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem("ink_token");
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(() => {
    try {
      const cached = localStorage.getItem("ink_site_settings");
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });

  const fetchMe = async () => {
    const currentToken = localStorage.getItem("ink_token");
    if (!currentToken) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const u = await api.getMe();
      if (u) {
        setUser(u);
      } else {
        localStorage.removeItem("ink_token");
        setToken(null);
        setUser(null);
      }
    } catch (err) {
      console.error("Auth check failed:", err);
      localStorage.removeItem("ink_token");
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchSettings = async () => {
    try {
      const s = await api.getSiteSettings();
      if (s) {
        setSiteSettings(s);
        try {
          localStorage.setItem("ink_site_settings", JSON.stringify(s));
        } catch (_) {}
      }
    } catch (err) {
      console.error("Failed to load site settings:", err);
    }
  };

  useEffect(() => {
    fetchMe();
    fetchSettings();
  }, [token]);

  // Firebase auth state observer for social session restore
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser && !localStorage.getItem("ink_token")) {
        try {
          const providerId = fbUser.providerData[0]?.providerId || "google.com";
          const isFacebook = providerId.includes("facebook");
          const payload = {
            email: fbUser.email || "",
            name: fbUser.displayName || "",
            photoUrl: fbUser.photoURL || "",
            firebaseUid: fbUser.uid,
            googleUid: !isFacebook ? fbUser.uid : undefined,
            facebookUid: isFacebook ? fbUser.uid : undefined,
            provider: isFacebook ? "facebook" : "google",
          };
          const res = isFacebook ? await api.facebookLogin(payload) : await api.googleLogin(payload);
          if (res && res.token && res.user) {
            login(res.token, res.user);
          }
        } catch (e) {
          console.error("Auto session sync from Firebase error:", e);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (siteSettings?.faviconUrl && siteSettings.faviconUrl.trim() !== "") {
      const url = siteSettings.faviconUrl.trim();
      let link: HTMLLinkElement | null = document.querySelector("link[rel*='icon']");
      if (!link) {
        link = document.createElement("link");
        link.rel = "shortcut icon";
        document.head.appendChild(link);
      }
      link.href = url;
    }
    if (siteSettings?.siteName) {
      document.title = `${siteSettings.siteName}${siteSettings.tagline ? ` | ${siteSettings.tagline}` : ""}`;
    }
  }, [siteSettings]);

  const login = (newToken: string, newUser: User) => {
    try {
      localStorage.setItem("ink_token", newToken);
    } catch (_) {}
    setToken(newToken);
    setUser(newUser);
  };

  const loginWithGoogle = async (): Promise<User> => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const fbUser = result.user;
      
      const payload = {
        email: fbUser.email || "",
        name: fbUser.displayName || "",
        photoUrl: fbUser.photoURL || "",
        googleUid: fbUser.uid,
        firebaseUid: fbUser.uid,
        provider: "google",
      };

      const res = await api.googleLogin(payload);
      if (res && res.token && res.user) {
        login(res.token, res.user);
        return res.user;
      }
      throw new Error("Failed to receive customer profile from server");
    } catch (error: any) {
      console.error("Google sign in error:", error);
      if (error.code === "auth/popup-closed-by-user") {
        throw new Error("Google Sign-In popup was closed before completing.");
      }
      if (error.code === "auth/cancelled-popup-request") {
        throw new Error("Only one popup request allowed at a time.");
      }
      throw error;
    }
  };

  const loginWithFacebook = async (): Promise<User> => {
    try {
      const result = await signInWithPopup(auth, facebookProvider);
      const fbUser = result.user;
      
      const payload = {
        email: fbUser.email || "",
        name: fbUser.displayName || "",
        photoUrl: fbUser.photoURL || "",
        facebookUid: fbUser.uid,
        firebaseUid: fbUser.uid,
        provider: "facebook",
      };

      const res = await api.facebookLogin(payload);
      if (res && res.token && res.user) {
        login(res.token, res.user);
        return res.user;
      }
      throw new Error("Failed to receive customer profile from server");
    } catch (error: any) {
      console.error("Facebook sign in error:", error);
      if (error.code === "auth/account-exists-with-different-credential") {
        throw new Error("An account already exists with the same email address. Please sign in with Google or Email.");
      }
      if (error.code === "auth/popup-closed-by-user") {
        throw new Error("Facebook Sign-In popup was closed before completing.");
      }
      throw error;
    }
  };

  const logout = async () => {
    try {
      localStorage.removeItem("ink_token");
    } catch (_) {}
    setToken(null);
    setUser(null);
    try {
      await fbSignOut(auth);
    } catch (e) {
      console.error("Firebase sign out error:", e);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        siteSettings,
        login,
        loginWithGoogle,
        loginWithFacebook,
        logout,
        refreshUser: fetchMe,
        refreshSiteSettings: fetchSettings,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

