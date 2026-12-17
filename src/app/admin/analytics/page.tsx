"use client";

import { useEffect, useState } from "react";
import { useProtectedRoute } from "@/hooks/useProtectedRoute";
import {
  getAnalyticsStats,
  getTopPages,
  getTopProjects,
  getLiveUsers,
} from "@/api/analyticsApi";
import { getProjects } from "@/api/projectApi";
import {
  AnalyticsStats,
  LiveUsersData,
  PageView,
  ProjectClick,
} from "@/types/analytics";
import { Project } from "@/types/project";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import { useSiteTheme } from "@/context/ThemeContext";

export default function AnalyticsPage() {
  const isAuthenticated = useProtectedRoute();
  const { theme } = useSiteTheme();
  const [stats, setStats] =
    useState<AnalyticsStats | null>(null);
  const [liveUsers, setLiveUsers] =
    useState<LiveUsersData | null>(null);
  const [topPages, setTopPages] = useState<
    PageView[]
  >([]);
  const [topProjects, setTopProjects] = useState<
    ProjectClick[]
  >([]);
  const [projects, setProjects] = useState<
    Project[]
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const statsData =
          await getAnalyticsStats();
        setStats(statsData);
        if (statsData.liveUsers) {
          setLiveUsers(statsData.liveUsers);
        }

        const pagesData =
          await getTopPages();
        setTopPages(pagesData);

        const projectsData =
          await getTopProjects();
        setTopProjects(projectsData);

        const projectsListData =
          await getProjects();
        setProjects(projectsListData);
      } catch (error) {
        console.error(
          "Failed to fetch analytics:",
          error
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Live polling for real-time online presence counter
  useEffect(() => {
    if (!isAuthenticated) return;

    const interval = setInterval(async () => {
      try {
        const live = await getLiveUsers();
        setLiveUsers(live);
      } catch {
        // Non-blocking background error
      }
    }, 12000);

    return () => clearInterval(interval);
  }, [isAuthenticated]);

  // Helper function to get project name by ID
  const getProjectName = (projectId: string): string => {
    const project = projects.find(
      (p) => p._id === projectId
    );
    return project?.title || projectId;
  };

  // Prevent render until auth is confirmed
  if (!isAuthenticated) {
    return null;
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 text-zinc-950 dark:bg-black p-10 dark:text-white transition-colors duration-200">
        <p>Loading analytics...</p>
      </main>
    );
  }

  if (!stats) {
    return (
      <main className="min-h-screen bg-slate-50 text-zinc-950 dark:bg-black p-10 dark:text-white transition-colors duration-200">
        <p>
          Failed to load analytics data
        </p>
      </main>
    );
  }

  // Prepare chart data - last 7 days only
  const dailyData = stats.dailyVisitors
    .sort(
      (a, b) =>
        new Date(a.date).getTime() -
        new Date(b.date).getTime()
    )
    .slice(-7);

  // Get top 5 pages
  const topPagesData = topPages.slice(0, 5);

  // Get top 5 projects
  const topProjectsData = topProjects.slice(0, 5);

  const gridStroke = theme === "dark" ? "#27272a" : "#e2e8f0";
  const axisStroke = theme === "dark" ? "#71717a" : "#64748b";

  return (
    <main className="min-h-screen bg-slate-50 text-zinc-950 dark:bg-black p-10 dark:text-white transition-colors duration-200">
      <div>
        <h1 className="text-4xl font-bold">
          Analytics
        </h1>

        <p className="mt-2 text-slate-600 dark:text-zinc-400">
          Portfolio metrics
        </p>
      </div>

      {/* Stat Cards */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {/* Metric: Live Online Presence */}
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 dark:border-emerald-500/30 dark:bg-emerald-950/20 p-6 relative overflow-hidden backdrop-blur-md">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
              Online Right Now
            </p>
            <span className="flex h-2.5 w-2.5 relative" title="Real-time live presence">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-zinc-950 dark:text-white">
              {liveUsers ? liveUsers.totalOnline : 1}
            </span>
            <span className="text-xs font-mono font-medium text-emerald-700 dark:text-emerald-400">active</span>
          </div>

          <p className="mt-1 text-xs text-slate-600 dark:text-zinc-400">
            {liveUsers
              ? `${liveUsers.visitorsOnline} visitors • ${liveUsers.adminsOnline} admin (you)`
              : "Counting active users..."}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-transparent dark:shadow-none p-6">
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            Total Visitors
          </p>

          <p className="mt-3 text-3xl font-bold">
            {stats.totalVisitors}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-transparent dark:shadow-none p-6">
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            Unique Visitors
          </p>

          <p className="mt-3 text-3xl font-bold">
            {stats.uniqueVisitors}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-transparent dark:shadow-none p-6">
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            Resume Downloads
          </p>

          <p className="mt-3 text-3xl font-bold">
            {stats.resumeDownloads}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-transparent dark:shadow-none p-6">
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            Contact Submissions
          </p>

          <p className="mt-3 text-3xl font-bold">
            {stats.contactSubmissions}
          </p>
        </div>
      </div>

      {/* Daily Visitors Chart */}
      <div className="mt-8 rounded-xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-transparent dark:shadow-none p-6">
        <h2 className="text-lg font-semibold">
          Daily Visitors (Last 7 Days)
        </h2>

        {dailyData.length > 0 ? (
          <div className="mt-4">
            <ResponsiveContainer
              width="100%"
              height={200}
            >
              <LineChart data={dailyData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={gridStroke}
                  vertical={false}
                />

                <XAxis
                  dataKey="date"
                  stroke={axisStroke}
                  style={{
                    fontSize: "12px",
                  }}
                />

                <YAxis
                  stroke={axisStroke}
                  style={{
                    fontSize: "12px",
                  }}
                />

                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#0891b2"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="mt-4 text-slate-500 dark:text-zinc-500">
            No data yet
          </p>
        )}
      </div>

      {/* Top Pages */}
      <div className="mt-8 rounded-xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-transparent dark:shadow-none p-6">
        <h2 className="text-lg font-semibold">
          Top Pages
        </h2>

        {topPagesData.length > 0 ? (
          <div className="mt-4 space-y-3">
            {topPagesData.map((page, index) => (
              <div
                key={index}
                className="flex items-center justify-between"
              >
                <span className="text-sm text-slate-700 dark:text-zinc-300">
                  {page.page}
                </span>

                <div className="flex items-center gap-3">
                  <div className="h-2 w-24 bg-slate-200 dark:bg-zinc-800 rounded">
                    <div
                      className="h-full bg-cyan-600 dark:bg-cyan-500 rounded"
                      style={{
                        width: `${
                          (page.views /
                            Math.max(
                              ...topPagesData.map(
                                (p) => p.views
                              )
                            )) *
                          100
                        }%`,
                      }}
                    />
                  </div>

                  <span className="w-8 text-right text-sm font-medium text-cyan-600 dark:text-cyan-400">
                    {page.views}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-slate-500 dark:text-zinc-500">
            No data yet
          </p>
        )}
      </div>

      {/* Top Projects */}
      <div className="mt-8 rounded-xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-transparent dark:shadow-none p-6">
        <h2 className="text-lg font-semibold">
          Project Engagement
        </h2>

        {topProjectsData.length > 0 ? (
          <div className="mt-4 space-y-3">
            {topProjectsData.map((project, index) => (
              <div
                key={index}
                className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
              >
                <span className="text-sm text-slate-700 dark:text-zinc-300 break-words">
                  {getProjectName(project.projectId)}
                </span>

                <div className="flex items-center gap-3">
                  <div className="h-2 w-24 bg-slate-200 dark:bg-zinc-800 rounded">
                    <div
                      className="h-full bg-cyan-600 dark:bg-cyan-500 rounded"
                      style={{
                        width: `${
                          (project.clicks /
                            Math.max(
                              ...topProjectsData.map(
                                (p) => p.clicks
                              )
                            )) *
                          100
                        }%`,
                      }}
                    />
                  </div>

                  <span className="w-8 text-right text-sm font-medium text-cyan-600 dark:text-cyan-400">
                    {project.clicks}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-slate-500 dark:text-zinc-500">
            No data yet
          </p>
        )}
      </div>
    </main>
  );
}