import Link from "next/link";

interface BlogCardProps {
  title: string;
  excerpt: string;
  slug: string;
}

export default function BlogCard({
  title,
  excerpt,
  slug,
}: BlogCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-transparent dark:shadow-none p-6 transition hover:border-cyan-500/40 dark:hover:border-cyan-400/40">
      <h3 className="text-2xl font-semibold text-zinc-950 dark:text-white">
        {title}
      </h3>

      <p className="mt-4 text-slate-600 dark:text-zinc-400">
        {excerpt}
      </p>

      <Link
        href={`/blogs/${slug}`}
        className="mt-6 inline-block font-medium text-cyan-600 hover:text-cyan-700 dark:text-cyan-400 dark:hover:text-cyan-300"
      >
        Read More →
      </Link>
    </div>
  );
}
