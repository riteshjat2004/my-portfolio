import { ReactNode } from "react";
import AdminNav from "@/components/admin/AdminNav";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 text-zinc-950 dark:bg-black dark:text-white flex flex-col transition-colors duration-200">
      <AdminNav />
      <div className="flex-1">{children}</div>
    </div>
  );
}
