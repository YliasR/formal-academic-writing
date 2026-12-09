"use client";

import { useMemo, useState } from "react";
import { Check, Search, X } from "lucide-react";
import { REFERENCE_TERMS } from "@/lib/curriculum";
import { Track } from "@/lib/types";

export function ReferenceClient() {
  const [filter, setFilter] = useState<"all" | Track>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return REFERENCE_TERMS.filter((item) => {
      if (filter !== "all" && item.track !== filter) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.quickTip.toLowerCase().includes(q)
      );
    });
  }, [filter, query]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
            Canvas Study Guide · 15 Formal + 15 Academic
          </span>
          <h1 className="font-editorial mt-1 text-3xl font-semibold text-slate-900 sm:text-4xl">
            30 Key Terminologies Cheat Sheet
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Quick definitions, weak-vs-strong examples, and memory tips for every course term.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search terms (e.g. APA, tact)..."
              className="w-60 rounded-xl border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none"
            />
          </div>

          <div className="flex rounded-xl border border-slate-300 bg-white p-1 text-xs font-semibold">
            {(
              [
                { id: "all", label: "All (30)" },
                { id: "formal", label: "Formal (15)" },
                { id: "academic", label: "Academic (15)" },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setFilter(btn.id)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 transition ${
                  filter === btn.id
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((item) => {
          const isFormal = item.track === "formal";
          return (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-[var(--border-soft)] bg-white p-5 shadow-2xs"
            >
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h2 className="text-base font-semibold text-slate-900">
                    {item.term}
                  </h2>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      isFormal
                        ? "bg-indigo-50 text-indigo-800"
                        : "bg-teal-50 text-teal-800"
                    }`}
                  >
                    {isFormal ? "Formal Writing" : "Academic Writing"}
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-slate-600">
                  {item.summary}
                </p>

                <div className="mt-4 space-y-2 text-xs">
                  <div className="flex items-start gap-2 rounded-lg bg-rose-50/70 px-3 py-2 text-rose-900">
                    <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
                    <div>
                      <span className="font-semibold">Weak: </span>
                      <span className="whitespace-pre-line">{item.weakExample}</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 rounded-lg bg-emerald-50/70 px-3 py-2 text-emerald-950">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <div>
                      <span className="font-semibold">Strong: </span>
                      <span className="whitespace-pre-line">{item.strongExample}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span className="font-semibold text-slate-700">Quick tip:</span>{" "}
                {item.quickTip}
              </div>
            </article>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          No terminologies matched &ldquo;{query}&rdquo;. Try another keyword.
        </div>
      )}
    </div>
  );
}
