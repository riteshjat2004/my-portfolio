"use client";

import { useState } from "react";
import Link from "next/link";
import { Moon, Sun, CheckCircle2, Lock, Sparkles, Loader2 } from "lucide-react";
import { useProtectedRoute } from "@/hooks/useProtectedRoute";
import { useSiteTheme } from "@/context/ThemeContext";
import type { SiteTheme } from "@/api/settingsApi";

export default function SettingsPage() {
  const isAuthenticated = useProtectedRoute();
  const { theme, isSyncing, setAdminTheme } = useSiteTheme();

  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isAuthenticated) {
    return null;
  }

  const handleSelectTheme = async (targetTheme: SiteTheme) => {
    if (isSyncing || theme === targetTheme) return;

    setStatusMessage(null);
    setErrorMessage(null);

    try {
      await setAdminTheme(targetTheme);
      setStatusMessage(
        `Global site theme switched to ${targetTheme === "dark" ? "Dark" : "Light"} Mode. All visitors and admin views now reflect this theme.`
      );
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to update site theme. Please try again.";
      setErrorMessage(msg);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 text-zinc-950 dark:bg-black dark:text-white p-6 sm:p-10 transition-colors duration-200">
      <div className="mx-auto max-w-4xl space-y-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 dark:border-zinc-800 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-500/30 dark:bg-cyan-500/10 dark:text-cyan-400 px-3 py-1 text-xs font-mono font-medium mb-3">
              <Lock className="w-3.5 h-3.5" />
              <span>ADMIN-ONLY GLOBAL CONTROL</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Site Settings & Theme
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-zinc-400">
              Control the active working theme for the entire portfolio, DevVault, blogs, and admin console.
            </p>
          </div>

          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 self-start sm:self-auto rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-cyan-500/50 hover:text-cyan-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-cyan-400 dark:hover:text-white transition shadow-sm dark:shadow-none"
          >
            <span>Preview Live Site</span>
            <span className="font-mono text-cyan-600 dark:text-cyan-400">↗</span>
          </Link>
        </div>

        {/* Status Notifications */}
        {statusMessage && (
          <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
            <span>{statusMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
            {errorMessage}
          </div>
        )}

        {/* Active Theme Selection Panel */}
        <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-950/80 dark:shadow-none space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
                <span>Global Working Mode</span>
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
                Visitors cannot override this setting. Selecting a mode persists it to the database and switches every page immediately.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-100 px-3.5 py-1.5 text-xs font-mono font-semibold text-slate-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 shrink-0">
              {isSyncing ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-600 dark:text-cyan-400" />
                  <span>Updating...</span>
                </>
              ) : (
                <>
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Active: {theme === "dark" ? "Dark Mode" : "Light Mode"}</span>
                </>
              )}
            </div>
          </div>

          {/* Two Theme Mode Cards */}
          <div className="grid gap-5 sm:grid-cols-2">
            {/* Dark Mode Card */}
            <button
              type="button"
              onClick={() => handleSelectTheme("dark")}
              disabled={isSyncing}
              className={`group text-left rounded-2xl border p-5 transition-all cursor-pointer disabled:cursor-wait ${
                theme === "dark"
                  ? "border-cyan-500 ring-2 ring-cyan-500/25 bg-zinc-950 text-white shadow-lg shadow-cyan-500/10"
                  : "border-slate-200 bg-slate-50 hover:border-slate-400 text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-200 dark:hover:border-zinc-700"
              }`}
            >
              {/* Visual Mini Preview */}
              <div className="mb-4 rounded-xl border border-zinc-800 bg-black p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="h-2.5 w-16 rounded-full bg-cyan-400" />
                  <div className="flex gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-zinc-700" />
                    <span className="h-2 w-2 rounded-full bg-zinc-700" />
                  </div>
                </div>
                <div className="h-3 w-3/4 rounded bg-zinc-200" />
                <div className="h-2 w-full rounded bg-zinc-700" />
                <div className="pt-1 flex gap-2">
                  <span className="h-5 w-16 rounded-md bg-cyan-400" />
                  <span className="h-5 w-16 rounded-md border border-zinc-700 bg-zinc-900" />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-900 border border-zinc-700 text-cyan-400">
                    <Moon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-base">Dark Mode</div>
                    <div
                      className={`text-xs ${
                        theme === "dark" ? "text-zinc-400" : "text-slate-500 dark:text-zinc-400"
                      }`}
                    >
                      Sleek obsidian & cyan aesthetic
                    </div>
                  </div>
                </div>

                {theme === "dark" && (
                  <span className="rounded-full bg-cyan-400 px-2.5 py-0.5 text-[11px] font-bold text-black">
                    Active
                  </span>
                )}
              </div>
            </button>

            {/* Light Mode Card */}
            <button
              type="button"
              onClick={() => handleSelectTheme("light")}
              disabled={isSyncing}
              className={`group text-left rounded-2xl border p-5 transition-all cursor-pointer disabled:cursor-wait ${
                theme === "light"
                  ? "border-cyan-600 ring-2 ring-cyan-600/25 bg-white text-zinc-950 shadow-lg shadow-cyan-600/10"
                  : "border-slate-200 bg-white hover:border-slate-400 text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-200 dark:hover:border-zinc-700"
              }`}
            >
              {/* Visual Mini Preview */}
              <div className="mb-4 rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="h-2.5 w-16 rounded-full bg-cyan-600" />
                  <div className="flex gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-slate-300" />
                    <span className="h-2 w-2 rounded-full bg-slate-300" />
                  </div>
                </div>
                <div className="h-3 w-3/4 rounded bg-zinc-900" />
                <div className="h-2 w-full rounded bg-slate-300" />
                <div className="pt-1 flex gap-2">
                  <span className="h-5 w-16 rounded-md bg-cyan-600" />
                  <span className="h-5 w-16 rounded-md border border-slate-300 bg-white" />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-50 border border-cyan-200 text-cyan-700">
                    <Sun className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-base">Light Mode</div>
                    <div
                      className={`text-xs ${
                        theme === "light" ? "text-slate-500" : "text-slate-500 dark:text-zinc-400"
                      }`}
                    >
                      Crisp daylight & slate clarity
                    </div>
                  </div>
                </div>

                {theme === "light" && (
                  <span className="rounded-full bg-cyan-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                    Active
                  </span>
                )}
              </div>
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
