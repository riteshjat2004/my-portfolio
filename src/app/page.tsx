import Navbar from "@/components/navigation/Navbar";
import Hero from "@/sections/hero/Hero";
import About from "@/sections/about/About";
import Skills from "@/sections/skills/Skills";
import Projects from "@/sections/projects/Projects";
import Blogs from "@/sections/blogs/Blogs";
import Experience from "@/sections/experience/Experience";
import Contact from "@/sections/contact/Contact";
import Footer from "@/sections/footer/Footer";

export default function Home() {
  return (
    <main className="w-full min-h-screen bg-slate-50 text-zinc-950 dark:bg-black dark:text-white transition-colors duration-200">
      <Navbar />
      <Hero />
      <About />
      <Skills />
      <Projects />
      <Blogs />
      <Experience />
      <Contact />
      <Footer />
    </main>
  );
}
