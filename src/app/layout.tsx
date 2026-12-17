// import "@fontsource/inter";

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ClientLayout from "./ClientLayout";
import { ThemeProvider } from "@/context/ThemeContext";
import type { SiteTheme } from "@/api/settingsApi";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Ritesh Jat - Full Stack Developer & AI Enthusiast",
  description:
    "Portfolio of Ritesh Jat, ECE undergraduate at MANIT Bhopal. Full Stack Developer passionate about AI and building impactful software products.",
};

const getApiBaseUrl = () => {
  const url =
    process.env.INTERNAL_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "https://portfolio-backend-9y68.onrender.com/api";
  return url.replace(/\/$/, "");
};

async function getInitialSiteTheme(): Promise<SiteTheme> {
  try {
    const res = await fetch(`${getApiBaseUrl()}/settings/theme`, {
      next: { revalidate: 5 },
      signal: AbortSignal.timeout(1200),
    });
    if (!res.ok) return "dark";
    const data = await res.json();
    return data?.theme === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialTheme = await getInitialSiteTheme();

  return (
    <html
      lang="en"
      data-theme={initialTheme}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased ${initialTheme}`}
    >
      <body className="min-h-full flex flex-col bg-slate-50 text-zinc-950 dark:bg-black dark:text-white transition-colors duration-200">
        <ThemeProvider initialTheme={initialTheme}>
          <ClientLayout />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
