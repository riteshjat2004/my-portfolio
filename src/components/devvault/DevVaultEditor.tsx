"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  DevVaultCategory,
  DevVaultContent,
  DevVaultBlock,
  DevVaultDifficulty,
  DevVaultStatus,
  DevVaultVisibility,
} from "@/types/devvault";
import {
  createDevVaultContent,
  updateDevVaultContent,
  discardDevVaultDraft,
} from "@/api/devvaultApi";
import { slugify } from "@/utils/slugify";
import DevVaultBlockList from "./DevVaultBlockList";
import DevVaultBlockRenderer from "./DevVaultBlockRenderer";
import DevVaultImageUploader from "./DevVaultImageUploader";

interface DevVaultEditorProps {
  initialContent?: DevVaultContent | null;
  categories: DevVaultCategory[];
  onSaveSuccess: (content: DevVaultContent) => void;
  onCancel: () => void;
}

const CONTENT_TYPES = [
  { value: "article", label: "Article / Deep Dive" },
  { value: "guide", label: "Step-by-Step Guide" },
  { value: "system_design", label: "System Design & Architecture" },
  { value: "hardware_guide", label: "Hardware & Firmware Guide" },
  { value: "cheatsheet", label: "Cheatsheet & Quick Ref" },
  { value: "snippet", label: "Code Snippet / Pattern" },
  { value: "tool", label: "Tooling & Workflow" },
];

const DIFFICULTIES: Array<{ value: DevVaultDifficulty; label: string; color: string }> = [
  { value: "beginner", label: "Beginner", color: "text-emerald-700 border-emerald-200 bg-emerald-50 dark:text-emerald-400 dark:border-emerald-500/30 dark:bg-emerald-500/10" },
  { value: "intermediate", label: "Intermediate", color: "text-amber-700 border-amber-200 bg-amber-50 dark:text-amber-400 dark:border-amber-500/30 dark:bg-amber-500/10" },
  { value: "advanced", label: "Advanced", color: "text-purple-700 border-purple-200 bg-purple-50 dark:text-purple-400 dark:border-purple-500/30 dark:bg-purple-500/10" },
];

export default function DevVaultEditor({
  initialContent,
  categories,
  onSaveSuccess,
  onCancel,
}: DevVaultEditorProps) {
  // If the published article has a pending working draft, load the draft edits into the editor
  const workingSource =
    initialContent?.hasDraft && initialContent?.draft
      ? ({ ...initialContent, ...initialContent.draft } as DevVaultContent)
      : initialContent;

  const isOriginallyPublished = initialContent?.status === "published";
  const [hasWorkingDraft, setHasWorkingDraft] = useState<boolean>(
    Boolean(initialContent?.status === "published" && initialContent?.hasDraft)
  );

  // Mode: "edit" | "preview" | "split"
  const [viewMode, setViewMode] = useState<"edit" | "preview" | "split">("edit");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [autoSlug, setAutoSlug] = useState(!initialContent);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Form states initialized from workingSource
  const [title, setTitle] = useState(workingSource?.title || "");
  const [slug, setSlug] = useState(workingSource?.slug || "");
  const [shortDescription, setShortDescription] = useState(workingSource?.shortDescription || "");
  const [category, setCategory] = useState<string>(() => {
    if (!workingSource?.category) {
      return categories[0]?._id || "";
    }
    return typeof workingSource.category === "object"
      ? (workingSource.category as DevVaultCategory)._id
      : workingSource.category;
  });
  const [contentType, setContentType] = useState(workingSource?.contentType || "article");
  const [difficulty, setDifficulty] = useState<DevVaultDifficulty>(workingSource?.difficulty || "intermediate");
  const [tagsInput, setTagsInput] = useState((workingSource?.tags || []).join(", "));
  const [status, setStatus] = useState<DevVaultStatus>(initialContent?.status || "draft");
  const [visibility, setVisibility] = useState<DevVaultVisibility>(workingSource?.visibility || "visible");
  const [featured, setFeatured] = useState<boolean>(Boolean(workingSource?.featured));
  const [ordering, setOrdering] = useState<number>(workingSource?.ordering || 0);
  const [readingTime, setReadingTime] = useState<number>(workingSource?.readingTime || 5);
  const [coverImage, setCoverImage] = useState<string>(workingSource?.coverImage || "");

  // Content blocks
  const [blocks, setBlocks] = useState<DevVaultBlock[]>(() => {
    const rawContent = workingSource?.content;
    if (!rawContent) return [];
    if (Array.isArray(rawContent)) return rawContent as DevVaultBlock[];
    if (typeof rawContent === "string") {
      return [
        {
          id: "legacy-1",
          type: "markdown",
          data: { markdown: rawContent },
        },
      ];
    }
    return [];
  });

  // Track changes
  const markDirty = () => setHasUnsavedChanges(true);

  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle);
    if (autoSlug) {
      setSlug(slugify(newTitle));
    }
    markDirty();
  };

  const toggleAutoSlug = () => {
    const next = !autoSlug;
    setAutoSlug(next);
    if (next && title) {
      setSlug(slugify(title));
      markDirty();
    }
  };

  // Handle Save
  const handleSave = useCallback(
    async (explicitStatus?: DevVaultStatus) => {
      if (!title.trim()) {
        setFeedback({ type: "error", message: "Topic title is required." });
        return;
      }
      if (!category) {
        setFeedback({ type: "error", message: "Please select a category." });
        return;
      }

      const isDraftSave = explicitStatus === "draft";
      const finalStatus = explicitStatus || status;
      const parsedTags = tagsInput
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean);

      const payload: Partial<DevVaultContent> & { action?: string; isDraftSave?: boolean } = {
        title: title.trim(),
        slug: slug.trim() || slugify(title),
        shortDescription: shortDescription.trim(),
        category,
        contentType,
        difficulty,
        tags: parsedTags,
        status: isOriginallyPublished && isDraftSave ? "published" : finalStatus,
        visibility,
        featured,
        ordering: Number(ordering) || 0,
        readingTime: Math.max(1, Number(readingTime) || 5),
        coverImage: coverImage.trim(),
        content: blocks,
      };

      if (isOriginallyPublished) {
        if (isDraftSave) {
          payload.action = "save_draft";
          payload.isDraftSave = true;
        } else {
          payload.action = "publish_draft";
          payload.status = "published";
        }
      }

      try {
        setIsSubmitting(true);
        setFeedback(null);

        let savedContent: DevVaultContent;
        if (initialContent?._id) {
          savedContent = await updateDevVaultContent(initialContent._id, payload);
          if (isOriginallyPublished && isDraftSave) {
            setHasWorkingDraft(true);
            setHasUnsavedChanges(false);
            setFeedback({
              type: "success",
              message:
                "Draft edits saved! The previously published version remains live on the website. Click 'Update Published' when you are ready to make these changes live.",
            });
            return;
          } else {
            setHasWorkingDraft(false);
            setFeedback({
              type: "success",
              message: isOriginallyPublished
                ? "Topic updated and published live successfully!"
                : "Topic updated successfully!",
            });
          }
        } else {
          savedContent = await createDevVaultContent(payload);
          setFeedback({ type: "success", message: "Topic created successfully!" });
        }

        setHasUnsavedChanges(false);
        setTimeout(() => {
          onSaveSuccess(savedContent);
        }, 600);
      } catch (err: unknown) {
        const errorMsg =
          (err as { response?: { data?: { message?: string } } })?.response?.data
            ?.message ||
          (err instanceof Error ? err.message : "Failed to save topic.");
        setFeedback({ type: "error", message: errorMsg });
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      title,
      slug,
      shortDescription,
      category,
      contentType,
      difficulty,
      tagsInput,
      status,
      visibility,
      featured,
      ordering,
      readingTime,
      coverImage,
      blocks,
      initialContent,
      isOriginallyPublished,
      onSaveSuccess,
    ]
  );

  const handleDiscardDraft = async () => {
    if (!initialContent?._id) return;
    if (
      !confirm(
        "Are you sure you want to discard your saved draft edits? The editor will revert to the live published version."
      )
    ) {
      return;
    }

    try {
      setIsSubmitting(true);
      setFeedback(null);
      const reverted = await discardDevVaultDraft(initialContent._id);

      setTitle(reverted.title || "");
      setSlug(reverted.slug || "");
      setShortDescription(reverted.shortDescription || "");
      setCategory(
        typeof reverted.category === "object"
          ? (reverted.category as DevVaultCategory)._id
          : reverted.category || categories[0]?._id || ""
      );
      setContentType(reverted.contentType || "article");
      setDifficulty(reverted.difficulty || "intermediate");
      setTagsInput((reverted.tags || []).join(", "));
      setStatus(reverted.status || "published");
      setVisibility(reverted.visibility || "visible");
      setFeatured(Boolean(reverted.featured));
      setOrdering(reverted.ordering || 0);
      setReadingTime(reverted.readingTime || 5);
      setCoverImage(reverted.coverImage || "");

      if (Array.isArray(reverted.content)) {
        setBlocks(reverted.content as DevVaultBlock[]);
      } else if (typeof reverted.content === "string") {
        setBlocks([
          {
            id: "legacy-1",
            type: "markdown",
            data: { markdown: reverted.content },
          },
        ]);
      } else {
        setBlocks([]);
      }

      setHasWorkingDraft(false);
      setHasUnsavedChanges(false);
      setFeedback({
        type: "success",
        message: "Draft edits discarded. Editor reverted to the live published version.",
      });
    } catch (err: unknown) {
      const errorMsg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ||
        (err instanceof Error ? err.message : "Failed to discard draft.");
      setFeedback({ type: "error", message: errorMsg });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Keyboard shortcut: Ctrl + S / Cmd + S to save
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleSave]);

  // Native browser guard for unsaved changes when closing / reloading tab
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges]);

  const handleCancel = () => {
    if (hasUnsavedChanges) {
      if (!confirm("You have unsaved changes. Discard and exit?")) {
        return;
      }
    }
    onCancel();
  };

  const selectedCategoryObj = categories.find((c) => c._id === category);

  return (
    <div className="space-y-6">
      {/* Top Header Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 dark:border-zinc-800 pb-5">
        <div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleCancel}
              className="text-xs text-slate-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white transition flex items-center gap-1 font-mono"
            >
              <span>←</span>
              <span>Back</span>
            </button>
            <h2 className="text-2xl font-black text-zinc-950 dark:text-white">
              {initialContent ? "Edit DevVault Topic" : "New DevVault Topic"}
            </h2>
            {hasUnsavedChanges && (
              <span className="rounded-full bg-amber-50 border border-amber-200 text-amber-700 dark:bg-amber-500/10 dark:border-amber-500/30 px-2 py-0.5 text-[11px] font-mono dark:text-amber-400">
                Unsaved Edits
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-slate-600 dark:text-zinc-400">
            Author modular technical knowledge with live block rendering and Cloudinary media.
          </p>
        </div>

        {/* View Mode Switcher and Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Mode Switcher */}
          <div className="rounded-xl border border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 p-1 flex items-center text-xs shadow-sm dark:shadow-none">
            <button
              type="button"
              onClick={() => setViewMode("edit")}
              className={`rounded-lg px-3 py-1 font-semibold transition ${
                viewMode === "edit"
                  ? "bg-slate-200 text-zinc-950 dark:bg-zinc-800 dark:text-white shadow"
                  : "text-slate-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
              }`}
            >
              Editor
            </button>
            <button
              type="button"
              onClick={() => setViewMode("preview")}
              className={`rounded-lg px-3 py-1 font-semibold transition ${
                viewMode === "preview"
                  ? "bg-cyan-600 text-white dark:bg-cyan-500 dark:text-black shadow"
                  : "text-slate-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
              }`}
            >
              Live Preview
            </button>
            <button
              type="button"
              onClick={() => setViewMode("split")}
              className={`hidden lg:block rounded-lg px-3 py-1 font-semibold transition ${
                viewMode === "split"
                  ? "bg-slate-200 text-zinc-950 dark:bg-zinc-800 dark:text-white shadow"
                  : "text-slate-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
              }`}
            >
              Split View
            </button>
          </div>

          {/* Quick Save Draft */}
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleSave("draft")}
            className="rounded-xl border border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-900 px-3.5 py-2 text-xs font-semibold dark:text-zinc-300 dark:hover:border-zinc-500 dark:hover:text-white transition disabled:opacity-50"
          >
            {isSubmitting ? "Saving..." : "Save Draft"}
          </button>

          {/* Publish / Update Published Button */}
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleSave("published")}
            className="rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white dark:bg-cyan-400 px-4 py-2 text-xs font-bold dark:text-black dark:hover:bg-cyan-300 shadow-md shadow-cyan-600/20 dark:shadow-cyan-400/20 transition disabled:opacity-50"
          >
            {isSubmitting
              ? "Saving..."
              : isOriginallyPublished
              ? "Update Published"
              : "🚀 Publish"}
          </button>
        </div>
      </div>

      {/* Working Draft Alert Banner */}
      {isOriginallyPublished && hasWorkingDraft && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 p-4 text-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 dark:text-amber-200">
          <div className="flex items-center gap-2.5">
            <span className="flex h-2 w-2 rounded-full bg-amber-500 dark:bg-amber-400 animate-pulse shrink-0" />
            <div>
              <span className="font-bold text-amber-800 dark:text-amber-300">
                Working Draft in Progress:
              </span>{" "}
              The previous version is still live on the website. Your draft
              edits are saved without unpublishing. When you are ready to make
              these edits live, click{" "}
              <strong className="text-zinc-950 dark:text-white underline">Update Published</strong>.
            </div>
          </div>
          <button
            type="button"
            onClick={handleDiscardDraft}
            disabled={isSubmitting}
            className="rounded-lg border border-amber-300 bg-white text-slate-700 hover:text-red-600 dark:border-amber-500/30 dark:bg-zinc-900/80 px-2.5 py-1 text-[11px] font-mono dark:text-zinc-300 dark:hover:text-red-400 hover:border-red-500/50 transition disabled:opacity-50 shrink-0 self-start sm:self-auto"
          >
            Discard Draft Edits
          </button>
        </div>
      )}

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`rounded-2xl p-4 text-sm font-medium flex items-center justify-between gap-3 ${
            feedback.type === "success"
              ? "border border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
              : "border border-red-200 bg-red-50 text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
          }`}
        >
          <div className="flex items-center gap-2">
            <span>{feedback.type === "success" ? "✓" : "⚠️"}</span>
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs opacity-70 hover:opacity-100"
          >
            ✕
          </button>
        </div>
      )}

      {/* Main Workspace Layout */}
      <div
        className={`grid gap-8 ${
          viewMode === "split" ? "lg:grid-cols-2" : "grid-cols-1"
        }`}
      >
        {/* LEFT / EDIT CONTAINER */}
        {(viewMode === "edit" || viewMode === "split") && (
          <div className="space-y-6">
            {/* Metadata Card */}
            <div className="rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950/70 dark:shadow-none p-6 backdrop-blur-md space-y-5">
              <h3 className="text-sm font-mono uppercase tracking-wider text-cyan-700 dark:text-cyan-400 font-bold border-b border-slate-200 dark:border-zinc-800/80 pb-3">
                Topic Metadata
              </h3>

              {/* Title & Slug */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-slate-600 dark:text-zinc-400 font-semibold mb-1">
                    Topic Title *
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="e.g. Docker Deep Dive or ESP32 Hardware & Pinout"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-base font-bold text-zinc-950 placeholder-slate-400 focus:border-cyan-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white dark:placeholder-zinc-600 dark:focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-mono text-slate-600 dark:text-zinc-400 font-semibold">
                        URL SLUG
                      </label>
                      <button
                        type="button"
                        onClick={toggleAutoSlug}
                        className={`text-[10px] font-mono transition ${
                          autoSlug ? "text-cyan-600 dark:text-cyan-400" : "text-slate-500 dark:text-zinc-500"
                        }`}
                      >
                        {autoSlug ? "⚡ Auto-sync" : "Manual"}
                      </button>
                    </div>
                    <input
                      type="text"
                      value={slug}
                      onChange={(e) => {
                        setSlug(e.target.value);
                        setAutoSlug(false);
                        markDirty();
                      }}
                      placeholder="topic-url-slug"
                      className="w-full font-mono rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-cyan-700 placeholder-slate-400 focus:border-cyan-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-cyan-300 dark:placeholder-zinc-600 dark:focus:border-cyan-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-slate-600 dark:text-zinc-400 font-semibold mb-1">
                      CATEGORY *
                    </label>
                    <select
                      value={category}
                      onChange={(e) => {
                        setCategory(e.target.value);
                        markDirty();
                      }}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-zinc-950 focus:border-cyan-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white dark:focus:border-cyan-400 focus:outline-none"
                    >
                      {categories.map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.icon ? `${c.icon} ` : ""}
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Short Description */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-600 dark:text-zinc-400 font-semibold mb-1">
                  Short Description / Executive Summary
                </label>
                <textarea
                  rows={2}
                  value={shortDescription}
                  onChange={(e) => {
                    setShortDescription(e.target.value);
                    markDirty();
                  }}
                  placeholder="A concise 1-2 sentence overview of what this topic teaches..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs sm:text-sm text-zinc-900 placeholder-slate-400 focus:border-cyan-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:placeholder-zinc-600 dark:focus:border-cyan-400 focus:outline-none leading-relaxed"
                />
              </div>

              {/* Content Type, Difficulty, Ordering, Reading Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-mono text-slate-600 dark:text-zinc-400 mb-1">
                    CONTENT TYPE
                  </label>
                  <select
                    value={contentType}
                    onChange={(e) => {
                      setContentType(e.target.value);
                      markDirty();
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-zinc-950 focus:border-cyan-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white dark:focus:border-cyan-400 focus:outline-none"
                  >
                    {CONTENT_TYPES.map((ct) => (
                      <option key={ct.value} value={ct.value}>
                        {ct.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-600 dark:text-zinc-400 mb-1">
                    DIFFICULTY
                  </label>
                  <select
                    value={difficulty}
                    onChange={(e) => {
                      setDifficulty(e.target.value as DevVaultDifficulty);
                      markDirty();
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-zinc-950 focus:border-cyan-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white dark:focus:border-cyan-400 focus:outline-none"
                  >
                    {DIFFICULTIES.map((d) => (
                      <option key={d.value} value={d.value}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-600 dark:text-zinc-400 mb-1">
                    DISPLAY ORDER #
                  </label>
                  <input
                    type="number"
                    value={ordering}
                    onChange={(e) => {
                      setOrdering(Number(e.target.value) || 0);
                      markDirty();
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-zinc-950 focus:border-cyan-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white dark:focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-600 dark:text-zinc-400 mb-1">
                    READING TIME (MINUTES)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={readingTime}
                    onChange={(e) => {
                      setReadingTime(Math.max(1, Number(e.target.value) || 1));
                      markDirty();
                    }}
                    placeholder="e.g. 5"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-zinc-950 focus:border-cyan-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white dark:focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* Tags Input */}
              <div>
                <label className="block text-xs font-mono text-slate-600 dark:text-zinc-400 font-semibold mb-1">
                  TAGS (COMMA SEPARATED)
                </label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => {
                    setTagsInput(e.target.value);
                    markDirty();
                  }}
                  placeholder="docker, containers, virtualization, linux, devops"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-zinc-950 placeholder-slate-400 focus:border-cyan-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white dark:placeholder-zinc-600 dark:focus:border-cyan-400 focus:outline-none"
                />
              </div>

              {/* Cover Image Upload (Cloudinary) */}
              <DevVaultImageUploader
                currentUrl={coverImage}
                onUploadSuccess={(url) => {
                  setCoverImage(url);
                  markDirty();
                }}
                onRemove={() => {
                  setCoverImage("");
                  markDirty();
                }}
                label="Topic Header / Cover Image"
                helperText="Upload schematic or topic banner to Cloudinary"
              />

              {/* Status & Visibility Flags */}
              <div className="pt-2 border-t border-slate-200 dark:border-zinc-800/80 flex flex-wrap items-center gap-4 text-xs">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={status === "published"}
                    onChange={(e) => {
                      setStatus(e.target.checked ? "published" : "draft");
                      markDirty();
                    }}
                    className="rounded border-slate-300 bg-white text-cyan-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-cyan-400 focus:ring-0"
                  />
                  <span className="font-semibold text-slate-700 dark:text-zinc-200">
                    Published Live
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={visibility === "visible"}
                    onChange={(e) => {
                      setVisibility(e.target.checked ? "visible" : "hidden");
                      markDirty();
                    }}
                    className="rounded border-slate-300 bg-white text-cyan-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-cyan-400 focus:ring-0"
                  />
                  <span className="font-semibold text-slate-700 dark:text-zinc-200">
                    Visible in Portal
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => {
                      setFeatured(e.target.checked);
                      markDirty();
                    }}
                    className="rounded border-slate-300 bg-white text-amber-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-amber-400 focus:ring-0"
                  />
                  <span className="font-semibold text-amber-600 dark:text-amber-400">
                    ★ Featured Topic
                  </span>
                </label>
              </div>
            </div>

            {/* Block List Editor */}
            <div className="rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950/70 dark:shadow-none p-6 backdrop-blur-md">
              <DevVaultBlockList
                blocks={blocks}
                onChange={(updated) => {
                  setBlocks(updated);
                  markDirty();
                }}
              />
            </div>
          </div>
        )}

        {/* RIGHT / PREVIEW CONTAINER */}
        {(viewMode === "preview" || viewMode === "split") && (
          <div className="rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950/90 dark:shadow-none p-6 sm:p-8 backdrop-blur-md space-y-6 overflow-y-auto max-h-[85vh] sticky top-4">
            {/* Realistic Article Header Preview */}
            <div className="border-b border-slate-200 dark:border-zinc-800 pb-6 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {selectedCategoryObj && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-500/30 dark:bg-cyan-500/10 px-3 py-1 text-xs font-mono font-medium dark:text-cyan-400">
                    <span>{selectedCategoryObj.icon || "🏛️"}</span>
                    <span>{selectedCategoryObj.name}</span>
                  </span>
                )}

                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-mono capitalize ${
                    DIFFICULTIES.find((d) => d.value === difficulty)?.color ||
                    "text-slate-600 border-slate-200 dark:text-zinc-400 dark:border-zinc-800"
                  }`}
                >
                  {difficulty}
                </span>

                <span className="rounded-full bg-slate-100 border border-slate-200 text-slate-600 dark:bg-zinc-900 dark:border-zinc-800 px-2.5 py-0.5 text-xs font-mono dark:text-zinc-400 capitalize">
                  {contentType.replace("_", " ")}
                </span>

                {featured && (
                  <span className="rounded-full bg-amber-50 border border-amber-200 text-amber-700 dark:bg-amber-500/10 dark:border-amber-500/30 px-2.5 py-0.5 text-xs font-mono dark:text-amber-400">
                    ★ Featured
                  </span>
                )}
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold text-zinc-950 dark:text-white tracking-tight">
                {title || "Untitled Topic Preview"}
              </h1>

              {shortDescription && (
                <p className="text-base sm:text-lg text-slate-600 dark:text-zinc-400 leading-relaxed font-normal">
                  {shortDescription}
                </p>
              )}

              {coverImage && (
                <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 dark:border-zinc-800 max-h-72 flex items-center justify-center dark:bg-black/60">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverImage}
                    alt={title}
                    className="max-h-72 w-full object-cover"
                  />
                </div>
              )}
            </div>

            {/* Block Body Preview */}
            <div className="pt-2">
              <DevVaultBlockRenderer blocks={blocks} interactive={true} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
