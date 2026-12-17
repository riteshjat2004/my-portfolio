import SectionTitle from "@/components/ui/SectionTitle";
import FadeIn from "@/components/ui/FadeIn";

const experiences = [
  {
    year: "2026",
    role: "Machine Learning with AI Intern",
    organization: "Internshala Trainings",
    description:
      "Worked on machine learning fundamentals, data preprocessing, model development, and AI-driven problem-solving through hands-on projects in a remote learning environment.",
  },
  {
    year: "2025",
    role: "Student Mentor",
    organization: "MANIT Bhopal",
    description:
      "Guided first-year students in academics, coding practices, and career development.",
  },
  {
    year: "2025",
    role: "IoT Summer Intern",
    organization: "PrepRight",
    description:
      "Worked on IoT concepts, sensors, microcontrollers, and real-world embedded systems applications.",
  },
  {
    year: "2023",
    role: "Mess Committee Member",
    organization: "MANIT Bhopal",
    description:
      "Coordinated communication and operations for facilities serving hundreds of students.",
  },
];

export default function Experience() {
  return (
    <FadeIn>
      <section
        id="experience"
        className="mx-auto max-w-6xl px-6 py-24"
      >
        <SectionTitle
          title="Experience"
          subtitle="Journey"
        />

        <div className="space-y-6">
          {experiences.map((item) => (
            <div
              key={item.role}
              className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900/50 dark:shadow-none backdrop-blur-sm p-6 transition-all duration-300 hover:border-cyan-500/40 dark:hover:border-cyan-400/30"
            >
              <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <h3 className="text-xl font-semibold text-zinc-950 dark:text-white">
                  {item.role}
                </h3>

                <span className="font-semibold text-cyan-600 dark:text-cyan-400">
                  {item.year}
                </span>
              </div>

              <p className="mt-2 font-medium text-slate-700 dark:text-zinc-300">
                {item.organization}
              </p>

              <p className="mt-4 text-slate-600 dark:text-zinc-400">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </FadeIn>
  );
}
