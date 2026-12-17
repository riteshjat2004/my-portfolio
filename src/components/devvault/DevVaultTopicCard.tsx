"use client";

import React from "react";
import Link from "next/link";
import { DevVaultContent, DevVaultCategory } from "@/types/devvault";
import { formatDate } from "@/utils/readingTime";

interface DevVaultTopicCardProps {
  topic: DevVaultContent;
  showCategory?: boolean;
}

export default function DevVaultTopicCard({
  topic,
  showCategory = true,
}: DevVaultTopicCardProps) {
  const catSlug =
    typeof topic.category === "object"
      ? (topic.category as DevVaultCategory).slug
      : "general";

  const catName =
    typeof topic.category === "object"
      ? (topic.category as DevVaultCategory).name
      : "General";

  const catIcon =
    typeof topic.category === "object"
      ? (topic.category as DevVaultCategory).icon || "🏛️"
      : "🏛️";

  const readingTimeMinutes =
    topic.readingTime && topic.readingTime >= 1 ? topic.readingTime : 5;
  const readingTime = `${readingTimeMinutes} min read`;
  const formattedDate = formatDate(topic.createdAt);

  const difficultyColors: Record<string, string> = {
    beginner: "text-emerald-700 border-emerald-200 bg-emerald-50 dark:text-emerald-400 dark:border-emerald-500/30 dark:bg-emerald-500/10",
    intermediate: "text-amber-700 border-amber-200 bg-amber-50 dark:text-amber-400 dark:border-amber-500/30 dark:bg-amber-500/10",
    advanced: "text-purple-700 border-purple-200 bg-purple-50 dark:text-purple-400 dark:border-purple-500/30 dark:bg-purple-500/10",
  };

  const diffClass =
    difficultyColors[topic.difficulty || "intermediate"] ||
    "text-slate-600 border-slate-200 bg-slate-100 dark:text-zinc-400 dark:border-zinc-700 dark:bg-zinc-800";

  return (
    <Link
      href={`/devvault/${catSlug}/${topic.slug}`}
      className="group relative flex flex-col justify-between rounded-3xl border border-slate-200 bg-white shadow-sm hover:border-cyan-500/50 hover:bg-slate-50/70 hover:shadow-xl hover:shadow-cyan-500/10 dark:border-zinc-800/90 dark:bg-zinc-950/70 dark:shadow-none dark:hover:border-cyan-500/50 dark:hover:bg-zinc-900/60 dark:hover:shadow-2xl dark:hover:shadow-cyan-950/20 p-5 sm:p-6 backdrop-blur-md transition-all duration-300 hover:-translate-y-1"
    >
      <div>
        {/* Cover Image or Technical Header Graphic */}
        {topic.coverImage ? (
          <div className="relative mb-4 h-40 w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-zinc-800 dark:bg-black/60">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={topic.coverImage}
              alt={topic.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
            {topic.featured && (
              <span className="absolute top-2.5 right-2.5 rounded-full bg-white/90 dark:bg-black/80 backdrop-blur-md border border-amber-500/50 px-2 py-0.5 text-[10px] font-mono font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                <span>★</span>
                <span>Featured</span>
              </span>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-between mb-3">
            {showCategory && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200 text-slate-700 dark:bg-zinc-900 dark:border-zinc-800 px-2.5 py-1 text-xs dark:text-zinc-300 font-mono">
                <span>{catIcon}</span>
                <span className="truncate max-w-[140px]">{catName}</span>
              </span>
            )}
            {topic.featured && (
              <span className="rounded-full bg-amber-50 border border-amber-200 text-amber-700 dark:bg-amber-500/10 dark:border-amber-500/30 px-2 py-0.5 text-[10px] font-mono dark:text-amber-400 font-bold ml-auto">
                ★ Featured
              </span>
            )}
          </div>
        )}

        {/* Title */}
        <h3 className="text-lg sm:text-xl font-bold tracking-tight text-zinc-950 group-hover:text-cyan-600 dark:text-white dark:group-hover:text-cyan-400 transition-colors line-clamp-2">
          {topic.title}
        </h3>

        {/* Short Description */}
        {topic.shortDescription && (
          <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed line-clamp-2">
            {topic.shortDescription}
          </p>
        )}
      </div>

      {/* Footer Metadata */}
      <div className="mt-6 pt-4 border-t border-slate-200 dark:border-zinc-900/80 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <div className="flex flex-wrap items-center gap-2">
          {topic.difficulty && (
            <span
              className={`rounded-md border px-2 py-0.5 text-[10px] uppercase font-semibold tracking-wider ${diffClass}`}
            >
              {topic.difficulty}
            </span>
          )}

          <span className="text-[11px] text-slate-500 dark:text-zinc-500">
            {topic.contentType ? topic.contentType.replace("_", " ") : "article"}
          </span>
        </div>

        <div className="flex items-center gap-2 text-slate-500 dark:text-zinc-500 text-[11px]">
          <span>{readingTime}</span>
          {formattedDate && (
            <>
              <span>•</span>
              <span>{formattedDate}</span>
            </>
          )}
        </div>
      </div>
    </Link>
  );
}
