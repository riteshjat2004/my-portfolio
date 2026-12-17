"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { DevVaultCategory, DevVaultContent, DevVaultBrainTreasure } from "@/types/devvault";
import DevVaultSearchBar from "./DevVaultSearchBar";
import DevVaultTopicCard from "./DevVaultTopicCard";
import DevVaultBrainTreasureCard from "./DevVaultBrainTreasureCard";

interface DevVaultHomeClientProps {
  categories: DevVaultCategory[];
  featuredTopics: DevVaultContent[];
  recentTopics: DevVaultContent[];
  brainTreasure?: DevVaultBrainTreasure[];
  totalBrainTreasure?: number;
}

export default function DevVaultHomeClient({
  categories: initialCategories,
  featuredTopics: initialFeatured,
  recentTopics: initialRecent,
  brainTreasure: initialBrainTreasure = [],
  totalBrainTreasure: initialTotalBT = 0,
}: DevVaultHomeClientProps) {
  // Client-side cache hydration so navigation is instant (0ms delay) and never appears empty
  const [categories, setCategories] = useState<DevVaultCategory[]>(initialCategories);
  const [featuredTopics, setFeaturedTopics] = useState<DevVaultContent[]>(initialFeatured);
  const [recentTopics, setRecentTopics] = useState<DevVaultContent[]>(initialRecent);
  const [brainTreasure, setBrainTreasure] = useState<DevVaultBrainTreasure[]>(initialBrainTreasure);
  const [totalBrainTreasure, setTotalBrainTreasure] = useState<number>(initialTotalBT);
  const [isClientHydrated, setIsClientHydrated] = useState(false);

  useEffect(() => {
    setIsClientHydrated(true);

    if (initialCategories.length > 0) {
      setCategories(initialCategories);
      setFeaturedTopics(initialFeatured);
      setRecentTopics(initialRecent);
      setBrainTreasure(initialBrainTreasure);
      setTotalBrainTreasure(initialTotalBT);

      try {
        sessionStorage.setItem(
          "devvault_home_cache_v2",
          JSON.stringify({
            categories: initialCategories,
            featuredTopics: initialFeatured,
            recentTopics: initialRecent,
            brainTreasure: initialBrainTreasure,
            totalBrainTreasure: initialTotalBT,
            timestamp: Date.now(),
          })
        );
      } catch {
        // Ignore quota limits
      }
    } else {
      // If props arrived empty (e.g. cold start / transient timeout), restore from client cache
      try {
        const raw = sessionStorage.getItem("devvault_home_cache_v2");
        if (raw) {
          const cached = JSON.parse(raw);
          if (cached && Array.isArray(cached.categories) && cached.categories.length > 0) {
            setCategories(cached.categories);
            setFeaturedTopics(cached.featuredTopics || []);
            setRecentTopics(cached.recentTopics || []);
            setBrainTreasure(cached.brainTreasure || []);
            setTotalBrainTreasure(cached.totalBrainTreasure || 0);
          }
        }
      } catch {
        // Ignore JSON error
      }
    }
  }, [initialCategories, initialFeatured, initialRecent, initialBrainTreasure, initialTotalBT]);

  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const difficulties = [
    { label: "All Levels", value: "all" },
    { label: "Beginner", value: "beginner" },
    { label: "Intermediate", value: "intermediate" },
    { label: "Advanced", value: "advanced" },
  ];

  // Filter recent topics
  const filteredTopics = recentTopics.filter((t) => {
    if (selectedDifficulty !== "all" && t.difficulty !== selectedDifficulty) {
      return false;
    }
    if (selectedCategory !== "all") {
      const catSlug =
        typeof t.category === "object"
          ? (t.category as DevVaultCategory).slug
          : t.category;
      if (catSlug !== selectedCategory) return false;
    }
    return true;
  });

  return (
    <div className="space-y-20">
      {/* 1. HERO SECTION */}
      <section className="relative pt-6 pb-4 text-center max-w-4xl mx-auto space-y-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-50 text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-400 px-4 py-1.5 text-xs font-mono">
          <span className="h-2 w-2 rounded-full bg-cyan-600 dark:bg-cyan-400 animate-pulse" />
          <span>TECHNICAL KNOWLEDGE BASE & SYSTEM BLUEPRINTS</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-zinc-950 dark:text-white leading-tight">
          Understand the technology.
          <br />
          <span className="bg-gradient-to-r from-cyan-600 via-indigo-600 to-purple-600 dark:from-cyan-400 dark:via-indigo-300 dark:to-purple-400 bg-clip-text text-transparent">
            Don&apos;t just copy it.
          </span>
        </h1>

        <p className="text-base sm:text-lg text-slate-600 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed">
          In-depth technical guides, architecture notes, firmware protocols, and mental models built for engineers and curious builders.
        </p>

        {/* Global Search Bar */}
        <div className="pt-2 max-w-2xl mx-auto">
          <DevVaultSearchBar placeholder="Search technologies, concepts, tools, commands..." />
        </div>
      </section>

      {/* 2. DYNAMIC CATEGORY EXPLORER */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-zinc-800/80 pb-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 dark:text-white tracking-tight flex items-center gap-2">
              <span>Explore Categories</span>
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-zinc-400">
              Browse technical domains organized into focused learning tracks.
            </p>
          </div>

          <span className="text-xs font-mono text-slate-500 dark:text-zinc-500">
            {categories.length} {categories.length === 1 ? "Domain" : "Domains"} Available
          </span>
        </div>

        {categories.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="rounded-3xl border border-slate-200 bg-white dark:border-zinc-800/80 dark:bg-zinc-950/60 p-6 sm:p-7 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="h-11 w-11 rounded-2xl bg-slate-200 dark:bg-zinc-800/90" />
                  <div className="h-5 w-20 rounded-full bg-slate-200 dark:bg-zinc-800/70" />
                </div>
                <div className="space-y-2 pt-1">
                  <div className="h-5 w-3/5 bg-slate-200 dark:bg-zinc-800 rounded-md" />
                  <div className="h-3.5 w-full bg-slate-100 dark:bg-zinc-800/60 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                href={`/devvault/${cat.slug}`}
                className="group relative flex flex-col justify-between rounded-3xl border border-slate-200 bg-white shadow-sm hover:border-cyan-500/50 hover:bg-slate-50/70 hover:shadow-xl hover:shadow-cyan-500/10 dark:border-zinc-800/80 dark:bg-zinc-950/60 dark:shadow-none dark:hover:border-cyan-500/50 dark:hover:bg-zinc-900/60 dark:hover:shadow-cyan-950/10 p-6 backdrop-blur-md transition-all duration-300 hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="h-12 w-12 rounded-2xl bg-slate-100 border border-slate-200 dark:bg-zinc-900 dark:border-zinc-800 flex items-center justify-center text-2xl group-hover:scale-110 group-hover:border-cyan-500/40 transition-transform">
                      {cat.icon || "🏛️"}
                    </span>
                    <span className="rounded-full bg-slate-100 border border-slate-200 text-slate-600 dark:bg-zinc-900 dark:border-zinc-800 px-3 py-1 text-xs font-mono dark:text-zinc-400">
                      {cat.contentCount ?? 0} {cat.contentCount === 1 ? "topic" : "topics"}
                    </span>
                  </div>

                  <h3 className="mt-5 text-xl font-bold text-zinc-950 group-hover:text-cyan-600 dark:text-white dark:group-hover:text-cyan-400 transition-colors">
                    {cat.name}
                  </h3>

                  <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed line-clamp-2">
                    {cat.description || "Technical knowledge and documentation."}
                  </p>
                </div>

                <div className="mt-6 flex items-center gap-1.5 text-xs font-mono font-bold text-cyan-600 dark:text-cyan-400 group-hover:translate-x-1 transition-transform">
                  <span>Explore Topics</span>
                  <span>→</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 3. FEATURED KNOWLEDGE SHOWCASE */}
      {featuredTopics.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-zinc-800/80 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-amber-500 dark:text-amber-400 text-lg">★</span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 dark:text-white tracking-tight">
                  Featured Blueprints
                </h2>
              </div>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-zinc-400">
                Foundational architecture breakdowns and comprehensive systems guides.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6">
            {featuredTopics.map((topic) => (
              <DevVaultTopicCard key={topic._id} topic={topic} />
            ))}
          </div>
        </section>
      )}

      {/* 4. DISCOVER / ALL TOPICS FEED */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-zinc-800/80 pb-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 dark:text-white tracking-tight">
              Recently Published Topics
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-zinc-400">
              Fresh insights, tutorials, debugging checklists, and technical notes.
            </p>
          </div>

          {/* Difficulty Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 p-1 text-xs shadow-sm dark:shadow-none">
            {difficulties.map((diff) => (
              <button
                key={diff.value}
                type="button"
                onClick={() => setSelectedDifficulty(diff.value)}
                className={`rounded-xl px-3 py-1 font-semibold transition ${
                  selectedDifficulty === diff.value
                    ? "bg-cyan-50 text-cyan-700 border border-cyan-200 dark:bg-cyan-500/20 dark:text-cyan-300 dark:border-cyan-500/40"
                    : "text-slate-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                }`}
              >
                {diff.label}
              </button>
            ))}
          </div>
        </div>

        {/* Category Filter Pills (if multiple categories) */}
        {categories.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-mono scrollbar-none">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`rounded-full px-3 py-1 transition border ${
                selectedCategory === "all"
                  ? "bg-zinc-900 border-zinc-900 text-white dark:bg-zinc-800 dark:border-zinc-700 dark:text-white"
                  : "bg-white border-slate-200 text-slate-600 hover:text-zinc-950 dark:bg-zinc-950 dark:border-zinc-800 dark:text-zinc-400 dark:hover:text-white"
              }`}
            >
              All Domains
            </button>
            {categories.map((c) => (
              <button
                key={c._id}
                type="button"
                onClick={() => setSelectedCategory(c.slug)}
                className={`rounded-full px-3 py-1 transition border whitespace-nowrap ${
                  selectedCategory === c.slug
                    ? "bg-cyan-50 border-cyan-300 text-cyan-800 dark:bg-zinc-800 dark:border-zinc-700 dark:text-cyan-300"
                    : "bg-white border-slate-200 text-slate-600 hover:text-zinc-950 dark:bg-zinc-950 dark:border-zinc-800 dark:text-zinc-400 dark:hover:text-white"
                }`}
              >
                {c.icon ? `${c.icon} ` : ""}
                {c.name}
              </button>
            ))}
          </div>
        )}

        {filteredTopics.length === 0 ? (
          recentTopics.length === 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="rounded-3xl border border-slate-200 bg-white dark:border-zinc-800/80 dark:bg-zinc-950/60 p-6 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="h-5 w-20 rounded-full bg-slate-200 dark:bg-zinc-800" />
                    <div className="h-4 w-16 bg-slate-100 dark:bg-zinc-800/50 rounded-md" />
                  </div>
                  <div className="h-5 w-4/5 bg-slate-200 dark:bg-zinc-800 rounded-md" />
                  <div className="h-3.5 w-full bg-slate-100 dark:bg-zinc-800/60 rounded-md" />
                  <div className="h-3.5 w-2/3 bg-slate-100 dark:bg-zinc-800/40 rounded-md" />
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-slate-200 bg-white dark:border-zinc-800/80 dark:bg-zinc-950/40 p-12 text-center text-slate-500 dark:text-zinc-500">
              <span className="text-2xl block mb-2">📚</span>
              No topics match the selected difficulty and domain filters.
            </div>
          )
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTopics.map((topic) => (
              <DevVaultTopicCard key={topic._id} topic={topic} />
            ))}
          </div>
        )}
      </section>

      {/* 5. BRAIN TREASURE SECTION (MAX 5) */}
      {brainTreasure.length > 0 && (
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-zinc-800/80 pb-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 dark:text-white tracking-tight flex items-center gap-2">
                <span>🧠 Brain Treasure</span>
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-zinc-400">
                Test your understanding. Think first, then reveal the answer.
              </p>
            </div>

            {totalBrainTreasure > 5 && (
              <Link
                href="/devvault/brain-treasure"
                className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-cyan-600 hover:text-cyan-700 dark:text-cyan-400 dark:hover:text-cyan-300 transition"
              >
                <span>View All ({totalBrainTreasure})</span>
                <span>→</span>
              </Link>
            )}
          </div>

          <div className="space-y-4">
            {brainTreasure.slice(0, 5).map((item) => (
              <DevVaultBrainTreasureCard key={item._id} item={item} />
            ))}
          </div>

          {totalBrainTreasure > 5 && (
            <div className="pt-4 text-center">
              <Link
                href="/devvault/brain-treasure"
                className="inline-flex items-center gap-2 rounded-2xl border border-cyan-200 bg-cyan-50 text-cyan-700 hover:bg-cyan-100 dark:border-cyan-500/30 dark:bg-cyan-500/10 px-6 py-3 text-xs font-mono font-bold dark:text-cyan-400 dark:hover:bg-cyan-500/20 dark:hover:border-cyan-500/50 transition shadow-sm dark:shadow-lg dark:shadow-cyan-950/20"
              >
                <span>Show All Questions</span>
                <span>→</span>
              </Link>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
