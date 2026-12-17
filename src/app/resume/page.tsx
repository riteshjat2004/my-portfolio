"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Navbar from "@/components/navigation/Navbar";
import Footer from "@/sections/footer/Footer";
import { getCurrentResume, getResumeApiUrl, getResumeDownloadUrl } from "@/api/profile";

export default function ResumePage() {
  const [resume, setResume] = useState<{
    resumeUrl: string;
    resumeFileName: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchResume = async () => {
      try {
        setLoading(true);
        const data = await getCurrentResume();
        setResume(data);
        setError("");
      } catch (err: any) {
        if (err?.response?.status === 404) {
          setResume(null);
        } else {
          setError("Resume is currently unavailable.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchResume();
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-zinc-950 dark:bg-black dark:text-white transition-colors duration-200">
      <Navbar />
      <main className="flex-1">
        <div className="mx-auto flex max-w-7xl flex-col px-6 py-10 sm:px-8 lg:px-10">
          <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950/80 dark:shadow-none p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-cyan-600 dark:text-cyan-400">Portfolio</p>
              <h1 className="mt-2 text-3xl font-bold text-zinc-950 dark:text-white">Resume Preview</h1>
              <p className="mt-2 text-slate-600 dark:text-zinc-400">
                Browse the latest uploaded resume without leaving the site.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/"
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-zinc-700 dark:bg-transparent dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                Back to Portfolio
              </Link>

              {resume?.resumeUrl && (
                <a
                  href={getResumeDownloadUrl()}
                  download={resume?.resumeFileName || "resume.pdf"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl bg-cyan-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-cyan-700 dark:bg-cyan-400 dark:text-black dark:hover:bg-cyan-300"
                >
                  Download Resume
                </a>
              )}
            </div>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500 shadow-sm dark:border-zinc-800 dark:bg-zinc-950/80 dark:text-zinc-400 dark:shadow-none">
              Loading resume...
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-10 text-center text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400">
              {error}
            </div>
          ) : resume?.resumeUrl ? (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-sm dark:border-zinc-800 dark:bg-zinc-950/80 dark:shadow-none">
              <object
                data={getResumeApiUrl()}
                type="application/pdf"
                className="h-[75vh] w-full min-h-[600px] rounded-xl border-0 bg-white"
              >
                <div className="flex min-h-[600px] flex-col items-center justify-center gap-3 rounded-xl bg-white p-8 text-center text-zinc-700">
                  <p className="text-lg font-semibold">Your browser could not render the PDF inline.</p>
                  <a
                    href={getResumeApiUrl()}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl bg-cyan-600 px-4 py-2 font-semibold text-white transition hover:bg-cyan-700 dark:bg-cyan-400 dark:text-black dark:hover:bg-cyan-300"
                  >
                    Open PDF in a new tab
                  </a>
                </div>
              </object>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500 shadow-sm dark:border-zinc-800 dark:bg-zinc-950/80 dark:text-zinc-400 dark:shadow-none">
              No resume has been uploaded yet.
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
