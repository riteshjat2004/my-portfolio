import Link from "next/link";
import { BarChart3 } from "lucide-react";

export default function AnalyticsCard() {
  return (
    <Link href="/admin/analytics">
      <div className="group cursor-pointer rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900/50 dark:shadow-none backdrop-blur-sm p-6 transition-all duration-300 hover:border-cyan-500/40 dark:hover:border-cyan-400/40 hover:-translate-y-1 hover:shadow-lg hover:shadow-cyan-500/10">
        <div className="flex items-center gap-3">
          <BarChart3
            size={30}
            className="text-cyan-600 dark:text-cyan-400"
          />

          <h3 className="text-2xl font-semibold text-zinc-950 dark:text-white">
            Analytics
          </h3>
        </div>

        <p className="mt-4 leading-7 text-slate-600 dark:text-zinc-400">
          Monitor visitors, resume downloads,
          project engagement and contact activity.
        </p>

        <div className="mt-6">
          <span className="font-medium text-cyan-600 hover:text-cyan-700 dark:text-cyan-400 dark:hover:text-cyan-300">
            View Analytics →
          </span>
        </div>
      </div>
    </Link>
  );
}
