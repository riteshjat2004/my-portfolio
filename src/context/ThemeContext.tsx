"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getSiteTheme, SiteTheme, updateSiteTheme } from "@/api/settingsApi";

interface ThemeContextValue {
  theme: SiteTheme;
  isSyncing: boolean;
  refreshTheme: () => Promise<void>;
  setAdminTheme: (nextTheme: SiteTheme) => Promise<void>;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "dark",
  isSyncing: false,
  refreshTheme: async () => {},
  setAdminTheme: async () => {},
});

const THEME_CHANNEL = "portfolio_site_theme_channel";

function applyThemeToDocument(theme: SiteTheme) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.setAttribute("data-theme", theme);
  root.classList.remove("dark", "light");
  root.classList.add(theme);
  root.style.colorScheme = theme;
}

export function ThemeProvider({
  initialTheme = "dark",
  children,
}: {
  initialTheme?: SiteTheme;
  children: React.ReactNode;
}) {
  const [theme, setTheme] = useState<SiteTheme>(initialTheme);
  const [isSyncing, setIsSyncing] = useState(false);

  // Ensure document attributes reflect active theme
  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  const refreshTheme = useCallback(async () => {
    try {
      const data = await getSiteTheme();
      const serverTheme: SiteTheme = data?.theme === "light" ? "light" : "dark";
      setTheme((prev) => (prev === serverTheme ? prev : serverTheme));
    } catch {
      // Keep current theme if backend is temporarily waking up
    }
  }, []);

  // Sync live theme from backend on mount & window focus
  useEffect(() => {
    refreshTheme();

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        refreshTheme();
      }
    };

    const handleFocus = () => {
      refreshTheme();
    };

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel(THEME_CHANNEL);
      channel.onmessage = (event) => {
        const incoming = event.data?.theme;
        if (incoming === "dark" || incoming === "light") {
          setTheme(incoming);
        }
      };
    }

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("focus", handleFocus);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("focus", handleFocus);
      channel?.close();
    };
  }, [refreshTheme]);

  const setAdminTheme = useCallback(async (nextTheme: SiteTheme) => {
    setIsSyncing(true);
    try {
      const res = await updateSiteTheme(nextTheme);
      const confirmedTheme: SiteTheme = res?.theme === "light" ? "light" : "dark";
      setTheme(confirmedTheme);
      applyThemeToDocument(confirmedTheme);

      if (typeof BroadcastChannel !== "undefined") {
        const channel = new BroadcastChannel(THEME_CHANNEL);
        channel.postMessage({ theme: confirmedTheme });
        channel.close();
      }
    } finally {
      setIsSyncing(false);
    }
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, isSyncing, refreshTheme, setAdminTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useSiteTheme() {
  return useContext(ThemeContext);
}
