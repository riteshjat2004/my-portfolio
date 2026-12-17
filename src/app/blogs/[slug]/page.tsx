import { notFound } from "next/navigation";
import { Metadata } from "next";
import Link from "next/link";
import MarkdownRenderer from "@/components/markdown/MarkdownRenderer";
import Navbar from "@/components/navigation/Navbar";
import Footer from "@/sections/footer/Footer";
import { Blog } from "@/types/blog";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

async function fetchBlog(slug: string): Promise<Blog | null> {
  try {
    const apiUrl =
      process.env.INTERNAL_API_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      "http://localhost:5000/api";

    const res = await fetch(`${apiUrl}/blogs/${encodeURIComponent(slug)}`, {
      cache: "no-store",
    });

    if (!res.ok) {
      return null;
    }

    return await res.json();
  } catch (error) {
    console.error("Failed to fetch blog post:", error);
    return null;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const blog = await fetchBlog(slug);

  if (!blog) {
    return {
      title: "Blog Not Found | Portfolio",
      description: "The requested blog post could not be found.",
    };
  }

  return {
    title: `${blog.title} | Portfolio`,
    description: blog.excerpt,
    openGraph: {
      title: blog.title,
      description: blog.excerpt,
      type: "article",
      images: blog.coverImage ? [{ url: blog.coverImage }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: blog.title,
      description: blog.excerpt,
      images: blog.coverImage ? [blog.coverImage] : [],
    },
  };
}

export default async function BlogPage({ params }: PageProps) {
  const { slug } = await params;
  const blog = await fetchBlog(slug);

  if (!blog) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-zinc-950 dark:bg-black dark:text-white transition-colors duration-200">
      <Navbar />
      <main className="flex-1 mx-auto max-w-4xl w-full px-6 py-16">
        <Link
          href="/blogs"
          className="mb-8 inline-flex items-center text-sm text-slate-600 hover:text-cyan-600 dark:text-zinc-400 dark:hover:text-cyan-400 transition"
        >
          ← Back to all blogs
        </Link>

        <h1 className="mb-4 text-4xl sm:text-5xl font-bold tracking-tight text-zinc-950 dark:text-white">
          {blog.title}
        </h1>

        <p className="mb-8 text-lg text-slate-600 dark:text-zinc-400 leading-relaxed">
          {blog.excerpt}
        </p>

        {blog.tags && blog.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-10">
            {blog.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-cyan-50 border border-cyan-200 px-3 py-1 text-xs font-mono text-cyan-700 dark:bg-zinc-800 dark:border-zinc-700/50 dark:text-cyan-300"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        <article className="prose dark:prose-invert max-w-none text-slate-700 dark:text-zinc-300">
          <MarkdownRenderer content={blog.content} />
        </article>
      </main>
      <Footer />
    </div>
  );
}