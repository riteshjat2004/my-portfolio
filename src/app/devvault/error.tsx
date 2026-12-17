"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/navigation/Navbar";
import Footer from "@/sections/footer/Footer";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function DevVaultError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error("DevVault Route Error caught by boundary:", error.message);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-zinc-950 dark:bg-black dark:text-white transition-colors duration-200">
      <Navbar />

      <main className="flex-1 mx-auto max-w-4xl w-full px-4 sm:px-8 py-20 flex flex-col items-center justify-center text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400 px-3.5 py-1 text-xs font-mono mb-6">
          <span className="h-1.5 w-1.5 rounded-full bg-rose-500 dark:bg-rose-400 animate-pulse" />
          <span>DEVVAULT CONNECTION STATUS</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-zinc-950 dark:text-white mb-4">
          Unable to load DevVault
        </h1>

        <p className="text-base sm:text-lg text-slate-600 dark:text-zinc-400 max-w-lg mb-8 leading-relaxed">
          Something went wrong while loading the technical knowledge base. This might be due to a temporary network issue or server connection.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => reset()}
            className="rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white dark:bg-cyan-500 dark:hover:bg-cyan-400 dark:text-black px-5 py-2.5 text-sm font-semibold transition active:scale-95 shadow-lg shadow-cyan-500/20"
          >
            Try Again
          </button>

          <Link
            href="/"
            className="rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white px-5 py-2.5 text-sm font-medium transition"
          >
            Return to Home
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
