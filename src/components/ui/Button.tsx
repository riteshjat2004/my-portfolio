interface ButtonProps {
  children: React.ReactNode;
  href?: string;
  variant?: "primary" | "secondary";
}

export default function Button({
  children,
  href = "#",
  variant = "primary",
}: ButtonProps) {
  const baseStyles =
    "inline-flex items-center justify-center rounded-xl px-6 py-3 font-medium transition-all duration-300";

  const variants = {
    primary:
      "bg-cyan-600 text-white hover:bg-cyan-700 dark:bg-cyan-400 dark:text-black dark:hover:bg-cyan-300",
    secondary:
      "border border-slate-300 text-zinc-900 hover:border-cyan-600 hover:text-cyan-600 dark:border-zinc-700 dark:text-white dark:hover:border-cyan-400 dark:hover:text-cyan-400",
  };

  return (
    <a
      href={href}
      className={`${baseStyles} ${variants[variant]}`}
    >
      {children}
    </a>
  );
}
