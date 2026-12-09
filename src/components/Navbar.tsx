"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, LayoutDashboard, PenTool } from "lucide-react";

export function Navbar() {
  const pathname = usePathname();

  const links = [
    { href: "/", label: "Join", icon: PenTool, match: (p: string) => p === "/" || p.startsWith("/workshop") },
    { href: "/dashboard", label: "Live Dashboard", icon: LayoutDashboard, match: (p: string) => p.startsWith("/dashboard") },
    { href: "/reference", label: "30-Term Guide", icon: BookOpen, match: (p: string) => p.startsWith("/reference") },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-soft)] bg-[var(--paper)]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold tracking-tight text-white transition group-hover:bg-indigo-800">
            FA
          </span>
          <div className="leading-tight">
            <div className="text-sm font-semibold text-slate-900">
              Formal &amp; Academic Writing
            </div>
            <div className="text-[11px] text-slate-500">
              Interactive Class Workshop · Ylias &amp; Wout
            </div>
          </div>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          {links.map((item) => {
            const Icon = item.icon;
            const active = item.match(pathname || "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition sm:text-sm ${
                  active
                    ? "bg-slate-900 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-200/60 hover:text-slate-900"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
