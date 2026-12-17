import Navbar from "@/components/navigation/Navbar";
import Footer from "@/sections/footer/Footer";
import DevVaultSkeleton from "@/components/devvault/DevVaultSkeleton";

export default function DevVaultLoading() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-zinc-950 dark:bg-black dark:text-white transition-colors duration-200">
      <Navbar />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-8 lg:px-12 py-12">
        <DevVaultSkeleton />
      </main>

      <Footer />
    </div>
  );
}
