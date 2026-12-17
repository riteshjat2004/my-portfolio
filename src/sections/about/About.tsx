import SectionTitle from "@/components/ui/SectionTitle";
import FadeIn from "@/components/ui/FadeIn";

export default function About() {
  return (
    <FadeIn>
      <section
        id="about"
        className="mx-auto max-w-6xl px-6 py-24"
      >
        <SectionTitle
          title="About Me"
          subtitle="Introduction"
        />

        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <p className="text-lg leading-8 text-slate-600 dark:text-zinc-400">
              I am an Electronics and Communication
              Engineering student at MANIT Bhopal
              passionate about Software Development,
              Artificial Intelligence, Problem Solving,
              and Full Stack Engineering.
            </p>

            <p className="mt-6 text-lg leading-8 text-slate-600 dark:text-zinc-400">
              I enjoy building scalable applications,
              exploring AI technologies, solving DSA
              problems, and working on projects that
              combine software with electronics.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-transparent dark:shadow-none p-6">
              <h3 className="text-3xl font-bold text-cyan-600 dark:text-cyan-400">
                450+
              </h3>
              <p className="mt-2 text-slate-600 dark:text-zinc-400">
                DSA Problems Solved
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-transparent dark:shadow-none p-6">
              <h3 className="text-3xl font-bold text-cyan-600 dark:text-cyan-400">
                8.59
              </h3>
              <p className="mt-2 text-slate-600 dark:text-zinc-400">
                Current CGPA (up to Semester VI)
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-transparent dark:shadow-none p-6">
              <h3 className="text-3xl font-bold text-cyan-600 dark:text-cyan-400">
                5+
              </h3>
              <p className="mt-2 text-slate-600 dark:text-zinc-400">
                Major Projects
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-transparent dark:shadow-none p-6">
              <h3 className="text-3xl font-bold text-cyan-600 dark:text-cyan-400">
                ECE
              </h3>
              <p className="mt-2 text-slate-600 dark:text-zinc-400">
                Undergraduate
              </p>
            </div>
          </div>
        </div>
      </section>
    </FadeIn>
  );
}
