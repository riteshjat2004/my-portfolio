interface SectionTitleProps {
  title: string;
  subtitle: string;
}

export default function SectionTitle({
  title,
  subtitle,
}: SectionTitleProps) {
  return (
    <div className="mb-12">
      <p className="mb-3 text-sm font-medium uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
        {subtitle}
      </p>

      <h2 className="text-4xl font-bold text-zinc-950 dark:text-white md:text-5xl">
        {title}
      </h2>
    </div>
  );
}
