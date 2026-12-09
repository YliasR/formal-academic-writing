import { Navbar } from "@/components/Navbar";
import { ReferenceClient } from "@/components/ReferenceClient";

export default function ReferencePage() {
  return (
    <div className="min-h-screen bg-[var(--paper)]">
      <Navbar />
      <ReferenceClient />
    </div>
  );
}
