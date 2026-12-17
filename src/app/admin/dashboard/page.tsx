"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useProtectedRoute } from "@/hooks/useProtectedRoute";
import { getProjects } from "@/api/projectApi";
import { getAdminBlogs } from "@/api/blogApi";
import { getContacts } from "@/api/contactApi";
import { getAnalyticsStats, getLiveUsers } from "@/api/analyticsApi";
import { getCurrentResume } from "@/api/profile";
import { getAdminDevVaultCategories } from "@/api/devvaultApi";
import { Project } from "@/types/project";
import { Blog } from "@/types/blog";
import { Contact } from "@/types/contact";
import { AnalyticsStats, LiveUsersData } from "@/types/analytics";
import { DevVaultCategory } from "@/types/devvault";
import { useSiteTheme } from "@/context/ThemeContext";

export default function Dashboard() {
  const isAuthenticated = useProtectedRoute();
  const { theme, isSyncing, setAdminTheme } = useSiteTheme();

  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<Project[]>([]);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsStats | null>(null);
  const [liveUsers, setLiveUsers] = useState<LiveUsersData | null>(null);
  const [resumeData, setResumeData] = useState<{
    resumeUrl?: string;
    resumeFileName?: string;
  } | null>(null);
  const [vaultCategories, setVaultCategories] = useState<DevVaultCategory[]>([]);

  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchAllDashboardData = async () => {
      try {
        setLoading(true);
        const [projectsRes, blogsRes, contactsRes, analyticsRes, resumeRes, vaultRes] =
          await Promise.allSettled([
            getProjects(),
            getAdminBlogs(),
            getContacts(),
            getAnalyticsStats(),
            getCurrentResume(),
            getAdminDevVaultCategories(),
          ]);

        if (projectsRes.status === "fulfilled") {
          setProjects(projectsRes.value || []);
        }
        if (blogsRes.status === "fulfilled") {
          setBlogs(blogsRes.value || []);
        }
        if (contactsRes.status === "fulfilled") {
          setContacts(contactsRes.value || []);
        }
        if (analyticsRes.status === "fulfilled") {
          setAnalytics(analyticsRes.value || null);
          if (analyticsRes.value?.liveUsers) {
            setLiveUsers(analyticsRes.value.liveUsers);
          }
        }
        if (resumeRes.status === "fulfilled") {
          setResumeData(resumeRes.value || null);
        }
        if (vaultRes.status === "fulfilled") {
          setVaultCategories(vaultRes.value || []);
        }
      } catch (err) {
        console.error("Failed to load dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAllDashboardData();
  }, [isAuthenticated]);

  // Live polling for online presence counter
  useEffect(() => {
    if (!isAuthenticated) return;

    const interval = setInterval(async () => {
      try {
        const live = await getLiveUsers();
        setLiveUsers(live);
      } catch {
        // Non-blocking
      }
    }, 12000);

    return () => clearInterval(interval);
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return null;
  }

  const featuredProjectsCount = projects.filter((p) => p.featured).length;
  const publishedBlogsCount = blogs.filter((b) => b.published).length;
  const totalVisitors = analytics?.totalVisitors ?? 0;
  const uniqueVisitors = analytics?.uniqueVisitors ?? 0;
  const resumeDownloads = analytics?.resumeDownloads ?? 0;

  return (
    <main className="min-h-screen bg-slate-50 text-zinc-950 dark:bg-black dark:text-white px-6 py-10 sm:px-10 lg:px-12 transition-colors duration-200">
      {/* Top Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 dark:border-zinc-800/80 pb-8">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950 dark:text-white">
              Dashboard Overview
            </h1>
            <span
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 px-3 py-1 text-xs font-medium dark:text-emerald-400"
              title="Real-time live presence"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
              {liveUsers ? `${liveUsers.totalOnline} Online (${liveUsers.visitorsOnline} visitors • ${liveUsers.adminsOnline} admin)` : "Live & Operational"}
            </span>
          </div>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-zinc-400">
            Welcome back! Here is a summary of your portfolio activity, content, and inquiries.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:border-cyan-500 hover:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-900 px-4 py-2.5 text-sm font-semibold dark:text-zinc-200 transition dark:hover:border-cyan-400 dark:hover:text-white shadow-sm dark:shadow-none"
          >
            <span>Live Portfolio</span>
            <span className="text-cyan-600 dark:text-cyan-400 font-mono">↗</span>
          </Link>
        </div>
      </div>

      {/* KPI Stats Metric Row */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {/* Metric: Online Right Now */}
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 dark:border-emerald-500/30 dark:bg-emerald-950/20 p-5 backdrop-blur-md">
          <div className="flex items-center justify-between text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
            <span>Online Right Now</span>
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2 text-3xl font-extrabold text-zinc-950 dark:text-white">
            <span>{loading ? "..." : (liveUsers?.totalOnline ?? 1)}</span>
            <span className="text-xs font-mono font-medium text-emerald-700 dark:text-emerald-400">active</span>
          </div>
          <p className="mt-1 text-xs text-slate-600 dark:text-zinc-400">
            {liveUsers
              ? `${liveUsers.visitorsOnline} visitors • ${liveUsers.adminsOnline} admin (you)`
              : "Counting active users..."}
          </p>
        </div>

        {/* Metric 1: Visitors */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950/70 dark:shadow-none p-5 backdrop-blur-md">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">
            <span>Total Visitors</span>
            <span className="text-cyan-600 dark:text-cyan-400 text-base">👥</span>
          </div>
          <div className="mt-3 text-3xl font-extrabold text-zinc-950 dark:text-white">
            {loading ? "..." : totalVisitors}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-zinc-500">
            {loading ? "Loading stats" : `${uniqueVisitors} unique visitors`}
          </p>
        </div>

        {/* Metric 2: Projects */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950/70 dark:shadow-none p-5 backdrop-blur-md">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">
            <span>Active Projects</span>
            <span className="text-indigo-600 dark:text-indigo-400 text-base">⚡</span>
          </div>
          <div className="mt-3 text-3xl font-extrabold text-zinc-950 dark:text-white">
            {loading ? "..." : projects.length}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-zinc-500">
            {loading ? "Loading projects" : `${featuredProjectsCount} featured on home`}
          </p>
        </div>

        {/* Metric 3: Blogs */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950/70 dark:shadow-none p-5 backdrop-blur-md">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">
            <span>Published Blogs</span>
            <span className="text-purple-600 dark:text-purple-400 text-base">✍️</span>
          </div>
          <div className="mt-3 text-3xl font-extrabold text-zinc-950 dark:text-white">
            {loading ? "..." : publishedBlogsCount}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-zinc-500">
            {loading ? "Loading blogs" : `${blogs.length - publishedBlogsCount} drafts saved`}
          </p>
        </div>

        {/* Metric 4: Messages */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950/70 dark:shadow-none p-5 backdrop-blur-md">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">
            <span>Contact Inquiries</span>
            <span className="text-emerald-600 dark:text-emerald-400 text-base">💬</span>
          </div>
          <div className="mt-3 text-3xl font-extrabold text-zinc-950 dark:text-white">
            {loading ? "..." : contacts.length}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-zinc-500">
            {contacts.length > 0 ? "Latest inquiry received" : "No inquiries yet"}
          </p>
        </div>
      </div>

      {/* Main Section Grid: Management Hub + Recent Activity */}
      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        {/* Left Column: Management Sections */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-white flex items-center gap-2">
            <span>Control Center</span>
            <span className="text-xs font-mono text-slate-500 dark:text-zinc-500">Management & Content</span>
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            {/* Projects Hub */}
            <div className="group rounded-3xl border border-slate-200 bg-white shadow-sm hover:border-cyan-500/50 dark:border-zinc-800/90 dark:bg-zinc-950/60 dark:shadow-none p-6 backdrop-blur-md transition dark:hover:border-cyan-500/50 hover:shadow-lg hover:shadow-cyan-500/10 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-2xl bg-cyan-50 border border-cyan-200 text-cyan-700 dark:bg-cyan-500/10 dark:border-cyan-500/30 flex items-center justify-center dark:text-cyan-400 font-bold">
                    📁
                  </div>
                  <span className="rounded-full bg-slate-100 border border-slate-200 text-slate-600 dark:bg-zinc-900 dark:border-zinc-800 px-2.5 py-0.5 text-xs font-mono dark:text-zinc-400">
                    {projects.length} Total
                  </span>
                </div>
                <h3 className="mt-4 text-xl font-bold text-zinc-950 group-hover:text-cyan-600 dark:text-white dark:group-hover:text-cyan-400 transition">
                  Projects
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                  Showcase engineering builds, architecture flows, tech stacks, and live demo links.
                </p>
              </div>
              <div className="mt-6 flex items-center gap-2">
                <Link
                  href="/admin/projects"
                  className="rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white dark:bg-cyan-400 dark:hover:bg-cyan-300 dark:text-black px-4 py-2 text-xs font-bold transition"
                >
                  Manage Projects →
                </Link>
              </div>
            </div>

            {/* Blogs Hub */}
            <div className="group rounded-3xl border border-slate-200 bg-white shadow-sm hover:border-purple-500/50 dark:border-zinc-800/90 dark:bg-zinc-950/60 dark:shadow-none p-6 backdrop-blur-md transition dark:hover:border-purple-500/50 hover:shadow-lg hover:shadow-purple-500/10 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-2xl bg-purple-50 border border-purple-200 text-purple-700 dark:bg-purple-500/10 dark:border-purple-500/30 flex items-center justify-center dark:text-purple-400 font-bold">
                    ✍️
                  </div>
                  <span className="rounded-full bg-slate-100 border border-slate-200 text-slate-600 dark:bg-zinc-900 dark:border-zinc-800 px-2.5 py-0.5 text-xs font-mono dark:text-zinc-400">
                    {publishedBlogsCount} Live
                  </span>
                </div>
                <h3 className="mt-4 text-xl font-bold text-zinc-950 group-hover:text-purple-600 dark:text-white dark:group-hover:text-purple-400 transition">
                  Blog Articles
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                  Author Markdown articles with custom tags, excerpts, covers, and publish status.
                </p>
              </div>
              <div className="mt-6 flex items-center gap-2">
                <Link
                  href="/admin/blogs"
                  className="rounded-xl border border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100 dark:border-purple-500/40 dark:bg-purple-500/10 px-4 py-2 text-xs font-bold dark:text-purple-300 transition dark:hover:bg-purple-500/20 dark:hover:text-white"
                >
                  Manage Articles →
                </Link>
              </div>
            </div>

            {/* Messages Hub */}
            <div className="group rounded-3xl border border-slate-200 bg-white shadow-sm hover:border-emerald-500/50 dark:border-zinc-800/90 dark:bg-zinc-950/60 dark:shadow-none p-6 backdrop-blur-md transition dark:hover:border-emerald-500/50 hover:shadow-lg hover:shadow-emerald-500/10 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-emerald-500/10 dark:border-emerald-500/30 flex items-center justify-center dark:text-emerald-400 font-bold">
                    💬
                  </div>
                  <span className="rounded-full bg-slate-100 border border-slate-200 text-slate-600 dark:bg-zinc-900 dark:border-zinc-800 px-2.5 py-0.5 text-xs font-mono dark:text-zinc-400">
                    {contacts.length} Messages
                  </span>
                </div>
                <h3 className="mt-4 text-xl font-bold text-zinc-950 group-hover:text-emerald-600 dark:text-white dark:group-hover:text-emerald-400 transition">
                  Contact Inquiries
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                  Review inquiries, feedback, recruiter messages, and client opportunities.
                </p>
              </div>
              <div className="mt-6 flex items-center gap-2">
                <Link
                  href="/admin/contact"
                  className="rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/40 dark:bg-emerald-500/10 px-4 py-2 text-xs font-bold dark:text-emerald-300 transition dark:hover:bg-emerald-500/20 dark:hover:text-white"
                >
                  View Messages →
                </Link>
              </div>
            </div>

            {/* Analytics Hub */}
            <div className="group rounded-3xl border border-slate-200 bg-white shadow-sm hover:border-amber-500/50 dark:border-zinc-800/90 dark:bg-zinc-950/60 dark:shadow-none p-6 backdrop-blur-md transition dark:hover:border-amber-500/50 hover:shadow-lg hover:shadow-amber-500/10 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 dark:bg-amber-500/10 dark:border-amber-500/30 flex items-center justify-center dark:text-amber-400 font-bold">
                    📊
                  </div>
                  <span className="rounded-full bg-slate-100 border border-slate-200 text-slate-600 dark:bg-zinc-900 dark:border-zinc-800 px-2.5 py-0.5 text-xs font-mono dark:text-zinc-400">
                    {resumeDownloads} Downloads
                  </span>
                </div>
                <h3 className="mt-4 text-xl font-bold text-zinc-950 group-hover:text-amber-600 dark:text-white dark:group-hover:text-amber-400 transition">
                  Analytics & Growth
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                  Track page popularity, project clicks, visitor sessions, and geographic trends.
                </p>
              </div>
              <div className="mt-6 flex items-center gap-2">
                <Link
                  href="/admin/analytics"
                  className="rounded-xl border border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 dark:border-amber-500/40 dark:bg-amber-500/10 px-4 py-2 text-xs font-bold dark:text-amber-300 transition dark:hover:bg-amber-500/20 dark:hover:text-white"
                >
                  View Analytics →
                </Link>
              </div>
            </div>

            {/* DevVault Hub */}
            <div className="group rounded-3xl border border-slate-200 bg-white shadow-sm hover:border-emerald-500/50 dark:border-zinc-800/90 dark:bg-zinc-950/60 dark:shadow-none p-6 backdrop-blur-md transition dark:hover:border-emerald-500/50 hover:shadow-lg hover:shadow-emerald-500/10 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-emerald-500/10 dark:border-emerald-500/30 flex items-center justify-center dark:text-emerald-400 font-bold">
                    🏛️
                  </div>
                  <span className="rounded-full bg-slate-100 border border-slate-200 text-slate-600 dark:bg-zinc-900 dark:border-zinc-800 px-2.5 py-0.5 text-xs font-mono dark:text-zinc-400">
                    {vaultCategories.length} Categories
                  </span>
                </div>
                <h3 className="mt-4 text-xl font-bold text-zinc-950 group-hover:text-emerald-600 dark:text-white dark:group-hover:text-emerald-400 transition">
                  DevVault Hub
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                  Dynamic technical knowledge base, system guides, notes, and category taxonomy.
                </p>
              </div>
              <div className="mt-6 flex items-center gap-2">
                <Link
                  href="/admin/devvault"
                  className="rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/40 dark:bg-emerald-500/10 px-4 py-2 text-xs font-bold dark:text-emerald-300 transition dark:hover:bg-emerald-500/20 dark:hover:text-white"
                >
                  Manage DevVault →
                </Link>
              </div>
            </div>

            {/* Site Theme & Settings Hub */}
            <div className="group rounded-3xl border border-slate-200 bg-white shadow-sm hover:border-cyan-500/50 dark:border-zinc-800/90 dark:bg-zinc-950/60 dark:shadow-none p-6 backdrop-blur-md transition dark:hover:border-cyan-500/50 hover:shadow-lg hover:shadow-cyan-500/10 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-2xl bg-cyan-50 border border-cyan-200 text-cyan-700 dark:bg-cyan-500/10 dark:border-cyan-500/30 flex items-center justify-center dark:text-cyan-400 font-bold">
                    {theme === "light" ? "☀️" : "🌙"}
                  </div>
                  <span className="rounded-full bg-slate-100 border border-slate-200 text-slate-600 dark:bg-zinc-900 dark:border-zinc-800 px-2.5 py-0.5 text-xs font-mono dark:text-zinc-400 capitalize">
                    {theme} Active
                  </span>
                </div>
                <h3 className="mt-4 text-xl font-bold text-zinc-950 group-hover:text-cyan-600 dark:text-white dark:group-hover:text-cyan-400 transition">
                  Site Appearance
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                  Admin-only global theme switcher controlling Dark & Light mode for all visitors.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={isSyncing}
                  onClick={() => setAdminTheme(theme === "dark" ? "light" : "dark")}
                  className="rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white dark:bg-cyan-400 dark:hover:bg-cyan-300 dark:text-black px-3.5 py-2 text-xs font-bold transition disabled:opacity-50"
                >
                  {isSyncing
                    ? "Switching..."
                    : `Switch to ${theme === "dark" ? "Light" : "Dark"}`}
                </button>
                <Link
                  href="/admin/settings"
                  className="rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:border-cyan-500/50 dark:border-zinc-700 dark:bg-zinc-900 px-3.5 py-2 text-xs font-semibold dark:text-zinc-300 dark:hover:text-white transition"
                >
                  Settings →
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Resume Status & Recent Messages Preview */}
        <div className="space-y-6">
          {/* Resume Snapshot Widget */}
          <div className="rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950/70 dark:shadow-none p-6 backdrop-blur-md">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-zinc-900">
              <h3 className="text-base font-bold text-zinc-950 dark:text-white flex items-center gap-2">
                <span>📄 Resume Status</span>
              </h3>
              <span className="rounded-full bg-cyan-50 border border-cyan-200 text-cyan-700 dark:bg-cyan-500/10 dark:border-cyan-500/30 px-2 py-0.5 text-[11px] font-mono dark:text-cyan-400">
                Active
              </span>
            </div>

            <div className="mt-4">
              <p className="text-xs text-slate-500 dark:text-zinc-400">Current file:</p>
              <p className="mt-1 text-sm font-semibold text-zinc-950 dark:text-white font-mono truncate">
                {resumeData?.resumeFileName || "resume.pdf"}
              </p>

              <div className="mt-4 flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
                <span>Direct Downloads</span>
                <span className="font-bold text-zinc-950 dark:text-white">{resumeDownloads}</span>
              </div>
            </div>

            <div className="mt-5 flex gap-2">
              <Link
                href="/admin/resume"
                className="w-full text-center rounded-xl bg-slate-100 border border-slate-200 text-slate-800 hover:border-cyan-500 hover:text-zinc-950 dark:bg-zinc-900 dark:border-zinc-800 px-4 py-2 text-xs font-bold dark:text-zinc-200 dark:hover:border-cyan-400 dark:hover:text-white transition"
              >
                Upload New PDF →
              </Link>
              <Link
                href="/resume"
                target="_blank"
                className="rounded-xl border border-slate-200 bg-slate-100 text-cyan-700 hover:bg-slate-200 dark:border-zinc-800 dark:bg-zinc-900 px-3 py-2 text-xs font-bold dark:text-cyan-400 dark:hover:bg-zinc-800 transition"
                title="Preview resume on public site"
              >
                ↗
              </Link>
            </div>
          </div>

          {/* Recent Messages Snapshot */}
          <div className="rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950/70 dark:shadow-none p-6 backdrop-blur-md">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-zinc-900">
              <h3 className="text-base font-bold text-zinc-950 dark:text-white flex items-center gap-2">
                <span>💬 Recent Inquiries</span>
              </h3>
              <Link
                href="/admin/contact"
                className="text-xs font-mono text-cyan-600 dark:text-cyan-400 hover:underline"
              >
                All ({contacts.length}) →
              </Link>
            </div>

            {loading ? (
              <div className="py-6 text-center text-xs text-slate-500 dark:text-zinc-500">
                Loading messages...
              </div>
            ) : contacts.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500 dark:text-zinc-500">
                No inquiries submitted yet.
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {contacts.slice(0, 3).map((contact) => (
                  <div
                    key={contact._id}
                    className="rounded-2xl border border-slate-200 bg-slate-50 hover:border-slate-300 dark:border-zinc-900 dark:bg-zinc-900/40 p-3.5 transition dark:hover:border-zinc-800"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-zinc-950 dark:text-white truncate max-w-[140px]">
                        {contact.name}
                      </span>
                      <span className="text-[10px] text-slate-500 dark:text-zinc-500 font-mono">
                        {contact.createdAt
                          ? new Date(contact.createdAt).toLocaleDateString()
                          : "Recent"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-cyan-700 dark:text-cyan-400/80 truncate">
                      {contact.email}
                    </p>
                    <p className="mt-1.5 text-xs text-slate-600 dark:text-zinc-400 line-clamp-2">
                      {contact.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}