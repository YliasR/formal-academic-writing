"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  LayoutDashboard,
  Mail,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";

function JoinFormCard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlSession = (searchParams.get("session") || "").toUpperCase();

  const [name, setName] = useState("");
  const [sessionCode, setSessionCode] = useState(urlSession || "CLASS1");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const savedName = localStorage.getItem("faw_student_name");
      const savedSession = localStorage.getItem("faw_session_code");
      if (savedName) setName(savedName);
      if (urlSession) {
        setSessionCode(urlSession);
      } else if (savedSession) {
        setSessionCode(savedSession);
      }
    } catch {
      // ignore storage errors
    }
  }, [urlSession]);

  function handleStart(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Enter your first name or a classroom nickname to start.");
      return;
    }
    const cleanSession =
      sessionCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "") || "CLASS1";

    try {
      localStorage.setItem("faw_student_name", trimmed);
      localStorage.setItem("faw_session_code", cleanSession);
      if (!localStorage.getItem("faw_student_id")) {
        localStorage.setItem(
          "faw_student_id",
          `stu-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
        );
      }
    } catch {
      // ignore
    }

    router.push(`/workshop?session=${encodeURIComponent(cleanSession)}`);
  }

  return (
    <form
      onSubmit={handleStart}
      className="rounded-2xl border border-[var(--border-soft)] bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Join the Workshop</h2>
          <p className="text-sm text-slate-500">
            2 live rounds · Instant auto-scoring &amp; class dashboard
          </p>
        </div>
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800">
          100 pts total
        </span>
      </div>

      <div className="space-y-4">
        <div>
          <label
            htmlFor="student-name"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Your Name or Nickname
          </label>
          <input
            id="student-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError("");
            }}
            placeholder="e.g. Alex V. or CyberFox"
            maxLength={40}
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div>
          <label
            htmlFor="session-code"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Classroom Session Code
          </label>
          <input
            id="session-code"
            type="text"
            value={sessionCode}
            onChange={(e) => setSessionCode(e.target.value.toUpperCase())}
            placeholder="CLASS1"
            maxLength={20}
            className="font-code w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm font-semibold uppercase tracking-wider text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          <p className="mt-1 text-xs text-slate-500">
            Leave as <span className="font-code font-semibold">CLASS1</span> unless Ylias or Wout shared a different code on the projector.
          </p>
        </div>

        {error && (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-800"
        >
          <span>Enter 2-Round Workshop</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[var(--paper)]">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-16">
        <div className="grid items-start gap-10 lg:grid-cols-12">
          {/* Left Hero */}
          <div className="lg:col-span-7">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/80 px-3.5 py-1 text-xs font-semibold text-indigo-900">
              <Sparkles className="h-3.5 w-3.5" />
              <span>90-Minute Interactive Lecture &amp; Live Writing Lab</span>
            </div>

            <h1 className="font-editorial text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
              Master{" "}
              <span className="text-[var(--formal)]">Formal</span> &amp;{" "}
              <span className="text-[var(--academic)]">Academic</span> Writing.
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600">
              Built for a full 1.5-hour interactive session with{" "}
              <strong>Ylias &amp; Wout</strong>. Complete{" "}
              <strong>Round 1 (Formal)</strong> right after Part 1, then return
              for <strong>Round 2 (Academic &amp; APA 7th)</strong> after the
              break—every submission auto-scores live on the class dashboard.
            </p>

            {/* 2 Round Preview Cards */}
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-indigo-200 bg-white p-5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
                    <Mail className="h-4 w-4" />
                  </span>
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                    Round 1 · 50 pts
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Formal Writing Lab (~10 min)
                </h3>
                <ul className="mt-2 space-y-1 text-xs text-slate-500">
                  <li>• 8 Formal Communication scenarios (24 pts)</li>
                  <li>• Task A: Formal Email Makeover (16 pts)</li>
                  <li>• Task B: Tactful Team Message (10 pts)</li>
                </ul>
              </div>

              <div className="rounded-xl border border-teal-200 bg-white p-5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                    <GraduationCap className="h-4 w-4" />
                  </span>
                  <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700">
                    Round 2 · 50 pts
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Academic &amp; APA Lab (~10 min)
                </h3>
                <ul className="mt-2 space-y-1 text-xs text-slate-500">
                  <li>• 8 Research, Analysis &amp; APA questions (24 pts)</li>
                  <li>• Task C: Academic Paragraph + In-Text APA (16 pts)</li>
                  <li>• Task D: APA 7th Reference List Entry (10 pts)</li>
                </ul>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
              <Clock className="h-3.5 w-3.5 text-amber-600" />
              <span>
                Your browser saves drafts automatically between Round 1 and Round 2.
              </span>
            </div>

            {/* Quick links for presenters / study guide */}
            <div className="mt-7 flex flex-wrap items-center gap-3 text-sm">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 font-medium text-slate-700 transition hover:border-slate-400 hover:text-slate-900"
              >
                <LayoutDashboard className="h-4 w-4 text-indigo-700" />
                <span>Open Projector Dashboard</span>
              </Link>
              <Link
                href="/reference"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 font-medium text-slate-700 transition hover:border-slate-400 hover:text-slate-900"
              >
                <BookOpen className="h-4 w-4 text-teal-700" />
                <span>Browse All 30 Canvas Terms</span>
              </Link>
            </div>
          </div>

          {/* Right Join Form */}
          <div className="lg:col-span-5">
            <Suspense
              fallback={
                <div className="h-80 animate-pulse rounded-2xl border border-[var(--border-soft)] bg-white" />
              }
            >
              <JoinFormCard />
            </Suspense>

            <div className="mt-4 flex items-center gap-2 px-1 text-xs text-slate-500">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-600" />
              <span>
                Submit Round 1 and Round 2 independently—your scores combine automatically into one total out of 100.
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
