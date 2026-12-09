import { Suspense } from "react";
import { Navbar } from "@/components/Navbar";
import { WorkshopClient } from "@/components/WorkshopClient";

export default function WorkshopPage() {
  return (
    <div className="min-h-screen bg-[var(--paper)]">
      <Navbar />
      <Suspense
        fallback={
          <div className="mx-auto max-w-4xl px-4 py-12 text-sm text-slate-500">
            Loading interactive workshop...
          </div>
        }
      >
        <WorkshopClient />
      </Suspense>
    </div>
  );
}
