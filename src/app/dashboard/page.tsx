import { Suspense } from "react";
import { Navbar } from "@/components/Navbar";
import { DashboardClient } from "@/components/DashboardClient";

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-[var(--paper)]">
      <Navbar />
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500">
            Loading live classroom dashboard...
          </div>
        }
      >
        <DashboardClient />
      </Suspense>
    </div>
  );
}
