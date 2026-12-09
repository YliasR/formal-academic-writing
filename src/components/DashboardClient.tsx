"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import QRCode from "qrcode";
import {
  AlertTriangle,
  BarChart3,
  Check,
  CheckCircle2,
  Copy,
  Database,
  Eye,
  EyeOff,
  Pause,
  Play,
  QrCode,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Timer,
  Trash2,
  Trophy,
  Users,
  XCircle,
} from "lucide-react";
import { DashboardSummary, WritingTaskId } from "@/lib/types";

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function DashboardClient() {
  const searchParams = useSearchParams();
  const initialSession = (searchParams.get("session") || "CLASS1").toUpperCase();

  const [sessionCode, setSessionCode] = useState(initialSession);
  const [sessionInput, setSessionInput] = useState(initialSession);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [anonymize, setAnonymize] = useState(false);
  const [showJoinBanner, setShowJoinBanner] = useState(true);
  const [qrSvg, setQrSvg] = useState("");
  const [joinUrl, setJoinUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [busyAction, setBusyAction] = useState(false);
  const [selectedSampleIdx, setSelectedSampleIdx] = useState(0);
  const [spotlightRound, setSpotlightRound] = useState<"round1" | "round2">("round1");

  // Built-in Classroom Countdown Timer (10:00 Lab / 5:00 Break / 3:00 Debrief)
  const [timerSeconds, setTimerSeconds] = useState(600);
  const [timerPreset, setTimerPreset] = useState(600);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  function applyTimerPreset(secs: number) {
    setTimerRunning(false);
    setTimerPreset(secs);
    setTimerSeconds(secs);
  }

  const fetchDashboard = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const res = await fetch(
          `/api/dashboard?session=${encodeURIComponent(sessionCode)}`,
          { cache: "no-store" }
        );
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Failed to load dashboard.");
          return;
        }
        setSummary(data as DashboardSummary);
        setError("");
      } catch {
        setError("Connection error while polling dashboard.");
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [sessionCode]
  );

  useEffect(() => {
    fetchDashboard(false);
  }, [fetchDashboard]);

  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(() => {
      fetchDashboard(true);
    }, 3000);
    return () => clearInterval(id);
  }, [autoRefresh, fetchDashboard]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const url = `${window.location.origin}/?session=${encodeURIComponent(sessionCode)}`;
    setJoinUrl(url);
    QRCode.toString(url, {
      type: "svg",
      margin: 1,
      width: 180,
      color: { dark: "#0f172a", light: "#ffffff" },
    })
      .then((svg) => setQrSvg(svg))
      .catch(() => setQrSvg(""));
  }, [sessionCode]);

  async function handleCopyLink() {
    if (!joinUrl) return;
    try {
      await navigator.clipboard.writeText(joinUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  }

  async function handleSeedDemo() {
    let pin = "";
    if (summary?.requiresPinToReset) {
      pin = window.prompt("Enter presenter PIN:") || "";
      if (!pin) return;
    }
    setBusyAction(true);
    try {
      const res = await fetch("/api/dashboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session: sessionCode, action: "seed-demo", pin }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setError(d.error || "Could not load demo submissions.");
      } else {
        await fetchDashboard(true);
      }
    } finally {
      setBusyAction(false);
    }
  }

  async function handleResetSession() {
    if (
      !window.confirm(
        `Clear all submissions for session "${sessionCode}"? This cannot be undone.`
      )
    ) {
      return;
    }
    let pin = "";
    if (summary?.requiresPinToReset) {
      pin = window.prompt("Enter presenter PIN to reset:") || "";
      if (!pin) return;
    }
    setBusyAction(true);
    try {
      const res = await fetch(
        `/api/dashboard?session=${encodeURIComponent(sessionCode)}&pin=${encodeURIComponent(pin)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setError(d.error || "Could not reset session.");
      } else {
        setSelectedSampleIdx(0);
        await fetchDashboard(true);
      }
    } finally {
      setBusyAction(false);
    }
  }

  const hardestQuestions = useMemo(() => {
    if (!summary) return [];
    const attempted = summary.questionStats.filter((q) => q.totalAttempts > 0);
    return [...attempted].sort((a, b) => a.accuracyPct - b.accuracyPct).slice(0, 3);
  }, [summary]);

  const maxBucketCount = useMemo(() => {
    if (!summary) return 1;
    return Math.max(1, ...summary.scoreBuckets.map((b) => b.count));
  }, [summary]);

  const activeSample = summary?.writingSamples[selectedSampleIdx] || null;

  const rubricGroups: { id: WritingTaskId; title: string; accent: string }[] = [
    { id: "email", title: "Round 1 · Task A (Formal Email · 16 pts)", accent: "bg-indigo-600" },
    { id: "tact", title: "Round 1 · Task B (Tactful Message · 10 pts)", accent: "bg-amber-600" },
    { id: "academic", title: "Round 2 · Task C (Academic Paragraph · 16 pts)", accent: "bg-teal-600" },
    { id: "apaRef", title: "Round 2 · Task D (APA 7th Reference · 10 pts)", accent: "bg-emerald-600" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Presenter Control Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-editorial text-3xl font-semibold text-slate-900">
              Live Classroom Dashboard
            </h1>
            {summary && (
              <>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                    summary.storageMode === "redis"
                      ? "bg-emerald-50 text-emerald-800"
                      : "bg-amber-50 text-amber-800"
                  }`}
                >
                  <Database className="h-3.5 w-3.5" />
                  {summary.storageMode === "redis"
                    ? "Upstash Redis · Live"
                    : "Local Dev (In-Memory)"}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                    summary.llmGraderEnabled
                      ? "bg-violet-50 text-violet-800"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {summary.llmGraderEnabled
                    ? `Gemini AI · ${summary.llmModel}`
                    : "Rubric Auto-Scorer"}
                </span>
              </>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-500">
            90-minute 2-round projector console · Auto-refreshes every 3 seconds
          </p>
        </div>

        {/* Action Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const clean =
                sessionInput.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "") ||
                "CLASS1";
              setSessionCode(clean);
              setSessionInput(clean);
            }}
            className="flex items-center overflow-hidden rounded-xl border border-slate-300 bg-white"
          >
            <input
              type="text"
              value={sessionInput}
              onChange={(e) => setSessionInput(e.target.value.toUpperCase())}
              maxLength={20}
              aria-label="Session code"
              className="font-code w-24 px-3 py-1.5 text-xs font-semibold uppercase text-slate-900 focus:outline-none"
            />
            <button
              type="submit"
              className="cursor-pointer border-l border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Switch
            </button>
          </form>

          <button
            type="button"
            onClick={() => setShowJoinBanner((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <QrCode className="h-3.5 w-3.5" />
            <span>{showJoinBanner ? "Hide QR" : "Show QR"}</span>
          </button>

          <button
            type="button"
            onClick={() => setAnonymize((v) => !v)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
              anonymize
                ? "border-indigo-600 bg-indigo-50 text-indigo-800"
                : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {anonymize ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            <span>{anonymize ? "Names Hidden" : "Hide Names"}</span>
          </button>

          <button
            type="button"
            onClick={() => setAutoRefresh((v) => !v)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
              autoRefresh
                ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                : "border-slate-300 bg-white text-slate-600"
            }`}
          >
            {autoRefresh ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{autoRefresh ? "Live" : "Paused"}</span>
          </button>

          <button
            type="button"
            onClick={() => fetchDashboard(false)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            title="Refresh now"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>

          <button
            type="button"
            disabled={busyAction}
            onClick={handleSeedDemo}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-800 hover:bg-indigo-100 disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Load Demo</span>
          </button>

          <button
            type="button"
            disabled={busyAction}
            onClick={handleResetSession}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Classroom Activity Countdown Timer Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-soft)] bg-white px-5 py-3 shadow-2xs">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <Timer className="h-5 w-5" />
          </span>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Classroom Timer (Projector)
            </div>
            <div
              className={`font-code text-2xl font-bold leading-none ${
                timerSeconds === 0
                  ? "text-rose-600"
                  : timerSeconds <= 60 && timerRunning
                    ? "text-amber-600"
                    : "text-slate-900"
              }`}
            >
              {formatClock(timerSeconds)}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { label: "10m Lab", secs: 600 },
            { label: "5m Break", secs: 300 },
            { label: "3m Debrief", secs: 180 },
          ].map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => applyTimerPreset(p.secs)}
              className={`cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                timerPreset === p.secs
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {p.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setTimerRunning((v) => !v)}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white transition ${
              timerRunning
                ? "bg-amber-600 hover:bg-amber-700"
                : "bg-emerald-600 hover:bg-emerald-700"
            }`}
          >
            {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{timerRunning ? "Pause" : "Start"}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTimerRunning(false);
              setTimerSeconds(timerPreset);
            }}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Warning if running without Redis */}
      {summary?.storageMode === "memory" && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <div>
            <strong>In-memory mode active:</strong> Great for local testing! On Vercel, connect Upstash Redis so all classmates&apos; submissions sync live.
          </div>
        </div>
      )}

      {error && (
        <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {/* Projector Join Banner with QR Code */}
      {showJoinBanner && (
        <div className="mb-6 grid items-center gap-6 rounded-2xl border border-slate-800 bg-slate-900 p-6 text-white shadow-sm md:grid-cols-12">
          <div className="md:col-span-8">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-200">
              Scan or Open Link to Participate
            </span>
            <h2 className="font-editorial mt-3 text-2xl font-semibold sm:text-3xl">
              Join the Formal &amp; Academic Writing Workshop
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Round 1 (Formal · 50 pts) after Part 1 → Round 2 (Academic &amp; APA 7th · 50 pts) after Part 2. Live results update here automatically.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <div className="font-code flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-sm text-white">
                <span className="max-w-xs truncate sm:max-w-md">{joinUrl || "..."}</span>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="ml-1 inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1 text-xs font-medium hover:bg-white/25"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-300" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copied ? "Copied" : "Copy"}</span>
                </button>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs">
                Session Code:{" "}
                <span className="font-code ml-1 text-base font-bold tracking-wider text-amber-300">
                  {sessionCode}
                </span>
              </div>
            </div>
          </div>

          <div className="flex justify-center md:col-span-4 md:justify-end">
            {qrSvg ? (
              <div
                className="overflow-hidden rounded-2xl bg-white p-3 shadow-md"
                dangerouslySetInnerHTML={{ __html: qrSvg }}
              />
            ) : (
              <div className="h-44 w-44 animate-pulse rounded-2xl bg-white/10" />
            )}
          </div>
        </div>
      )}

      {/* KPI Row */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[var(--border-soft)] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Participants</span>
            <Users className="h-4 w-4 text-slate-400" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900">
            {summary?.participantCount ?? 0}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Round 1: <strong>{summary?.round1Count ?? 0}</strong> · Round 2:{" "}
            <strong>{summary?.round2Count ?? 0}</strong>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-soft)] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Class Average Score</span>
            <Trophy className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-bold text-slate-900">
              {summary?.averageTotal ?? 0}
            </span>
            <span className="text-sm text-slate-400">/ 100</span>
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Median: <strong>{summary?.medianTotal ?? 0}</strong> pts
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-soft)] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Round 1 vs. Round 2 Avg</span>
            <BarChart3 className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-4">
            <div>
              <span className="text-2xl font-bold text-indigo-700">
                {summary?.averageFormalPct ?? 0}%
              </span>
              <span className="ml-1 text-xs text-slate-500">Formal</span>
            </div>
            <div>
              <span className="text-2xl font-bold text-teal-700">
                {summary?.averageAcademicPct ?? 0}%
              </span>
              <span className="ml-1 text-xs text-slate-500">Academic</span>
            </div>
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Calculated per completed round
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-soft)] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Writing Lab Average</span>
            <Sparkles className="h-4 w-4 text-teal-600" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900">
            {summary?.averageWritingPct ?? 0}%
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Across 4 auto-scored writing tasks
          </div>
        </div>
      </div>

      {/* Empty State */}
      {summary && summary.participantCount === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Users className="mx-auto h-10 w-10 text-slate-300" />
          <h3 className="mt-3 text-lg font-semibold text-slate-900">
            Waiting for student submissions...
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
            Start the 10-minute timer above when launching Round 1 or Round 2, or click{" "}
            <strong>Load Demo</strong> in the toolbar to preview all charts before class.
          </p>
        </div>
      ) : summary ? (
        <div className="space-y-6">
          {/* Row 1: Score Distribution + Q1–Q16 Heatmap */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-[var(--border-soft)] bg-white p-6 lg:col-span-4">
              <h2 className="text-base font-semibold text-slate-900">
                Score Distribution
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Combined performance bands (out of 100 pts)
              </p>

              <div className="mt-6 space-y-4">
                {summary.scoreBuckets.map((b, idx) => {
                  const pct = Math.round((b.count / maxBucketCount) * 100);
                  const colors = [
                    "bg-rose-500",
                    "bg-amber-500",
                    "bg-indigo-600",
                    "bg-emerald-600",
                  ];
                  return (
                    <div key={b.range}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700">
                          {b.label}{" "}
                          <span className="font-code text-slate-400">({b.range})</span>
                        </span>
                        <span className="font-semibold text-slate-900">{b.count}</span>
                      </div>
                      <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${colors[idx]}`}
                          style={{ width: `${b.count === 0 ? 0 : Math.max(8, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {hardestQuestions.length > 0 && (
                <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50/70 p-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-amber-800">
                    Top Discussion Topics (Lowest Accuracy)
                  </div>
                  <ul className="mt-2 space-y-1.5 text-xs text-amber-950">
                    {hardestQuestions.map((hq) => (
                      <li
                        key={hq.questionId}
                        className="flex items-center justify-between gap-2"
                      >
                        <span className="truncate font-medium">{hq.shortTitle}</span>
                        <span className="font-code shrink-0 rounded-full bg-amber-200/80 px-2 py-0.5 font-bold">
                          {hq.accuracyPct}%
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* 16-Question Accuracy Heatmap */}
            <div className="rounded-2xl border border-[var(--border-soft)] bg-white p-6 lg:col-span-8">
              <h2 className="text-base font-semibold text-slate-900">
                Quiz Accuracy by Question (Round 1: Q1–Q8 · Round 2: Q9–Q16)
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Spot class misconceptions instantly during both live debriefs
              </p>

              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {summary.questionStats.map((q) => {
                  const barColor =
                    q.totalAttempts === 0
                      ? "bg-slate-300"
                      : q.accuracyPct >= 75
                        ? "bg-emerald-500"
                        : q.accuracyPct >= 50
                          ? "bg-amber-500"
                          : "bg-rose-500";
                  return (
                    <div
                      key={q.questionId}
                      className="rounded-xl border border-slate-200 bg-slate-50/60 p-2.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-semibold text-slate-800">
                          {q.shortTitle}
                        </span>
                        <span className="font-code shrink-0 font-bold text-slate-900">
                          {q.totalAttempts === 0 ? "—" : `${q.accuracyPct}%`}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                          style={{ width: `${q.totalAttempts === 0 ? 0 : q.accuracyPct}%` }}
                        />
                      </div>
                      <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                        <span className="truncate">{q.topicTags[0]}</span>
                        <span>
                          {q.correctCount}/{q.totalAttempts}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Row 2: All 4 Writing Lab Rubric Breakdowns */}
          <div className="rounded-2xl border border-[var(--border-soft)] bg-white p-6">
            <h2 className="text-base font-semibold text-slate-900">
              Writing Lab Rubric Pass Rates (4 Tasks)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Class mastery per rubric criterion across Round 1 (Formal) and Round 2 (Academic &amp; APA 7th)
            </p>

            <div className="mt-5 grid gap-6 md:grid-cols-2">
              {rubricGroups.map((group) => {
                const items = summary.criterionStats.filter(
                  (c) => c.taskId === group.id
                );
                return (
                  <div
                    key={group.id}
                    className="space-y-3 rounded-xl border border-slate-100 bg-slate-50/50 p-4"
                  >
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      {group.title}
                    </h3>
                    {items.length === 0 ? (
                      <p className="text-xs text-slate-400">
                        No submissions for this round yet.
                      </p>
                    ) : (
                      items.map((c) => (
                        <div key={c.criterionId}>
                          <div className="mb-1 flex items-center justify-between text-xs">
                            <span className="font-medium text-slate-800">{c.label}</span>
                            <span className="font-code text-slate-600">
                              <strong>{c.passRatePct}%</strong> ({c.avgPoints}/{c.maxPoints})
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${group.accent}`}
                              style={{ width: `${c.passRatePct}%` }}
                            />
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Row 3: Leaderboard + 2-Round Writing Spotlight */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-[var(--border-soft)] bg-white p-6 lg:col-span-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">
                  Class Leaderboard
                </h2>
                <span className="text-xs text-slate-500">
                  {anonymize ? "Anonymized" : "Sorted by total"}
                </span>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                      <th className="py-2 pr-2">#</th>
                      <th className="py-2 pr-2">Student</th>
                      <th className="py-2 pr-2 text-right">R1 Formal</th>
                      <th className="py-2 pr-2 text-right">R2 Acad</th>
                      <th className="py-2 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {summary.leaderboard.map((row, idx) => (
                      <tr key={row.studentId} className="hover:bg-slate-50">
                        <td className="py-2.5 pr-2 font-bold text-slate-400">{idx + 1}</td>
                        <td className="py-2.5 pr-2 font-medium text-slate-900">
                          {anonymize ? `Student #${idx + 1}` : row.studentName}
                        </td>
                        <td className="font-code py-2.5 pr-2 text-right text-indigo-700">
                          {row.round1Done ? `${row.formalTotal}/50` : "—"}
                        </td>
                        <td className="font-code py-2.5 pr-2 text-right text-teal-700">
                          {row.round2Done ? `${row.academicTotal}/50` : "—"}
                        </td>
                        <td className="font-code py-2.5 text-right font-bold text-slate-900">
                          {row.totalScore}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Live Writing Spotlight */}
            <div className="rounded-2xl border border-[var(--border-soft)] bg-white p-6 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Writing Lab Spotlight (Class Review)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Toggle Round 1 (Formal) or Round 2 (Academic) to showcase real class examples
                  </p>
                </div>

                <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setSpotlightRound("round1")}
                    className={`cursor-pointer rounded-md px-2.5 py-1 transition ${
                      spotlightRound === "round1"
                        ? "bg-indigo-700 text-white"
                        : "text-slate-600"
                    }`}
                  >
                    Round 1 · Formal
                  </button>
                  <button
                    type="button"
                    onClick={() => setSpotlightRound("round2")}
                    className={`cursor-pointer rounded-md px-2.5 py-1 transition ${
                      spotlightRound === "round2"
                        ? "bg-teal-700 text-white"
                        : "text-slate-600"
                    }`}
                  >
                    Round 2 · Academic
                  </button>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {summary.writingSamples.slice(0, 6).map((s, idx) => (
                  <button
                    key={s.studentId}
                    type="button"
                    onClick={() => setSelectedSampleIdx(idx)}
                    className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                      selectedSampleIdx === idx
                        ? "bg-slate-900 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {anonymize ? `Sample #${idx + 1}` : s.studentName.split(" ")[0]}
                  </button>
                ))}
              </div>

              {activeSample && spotlightRound === "round1" && (
                <div className="mt-4 space-y-4">
                  <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-indigo-800">
                        Task A · Formal Email Makeover
                      </span>
                      <span className="font-code rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-bold text-indigo-900">
                        {activeSample.emailPoints}/{activeSample.emailMax} pts
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-slate-800">
                      Subject: {activeSample.emailSubject || "(empty)"}
                    </div>
                    <p className="mt-1.5 whitespace-pre-line rounded-lg bg-white p-3 text-xs leading-relaxed text-slate-700">
                      {activeSample.emailBody || "(no response submitted)"}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {activeSample.emailCriteria.map((c) => (
                        <span
                          key={c.id}
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                            c.passed
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-rose-100 text-rose-800"
                          }`}
                        >
                          {c.passed ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                          {c.label}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-amber-100 bg-amber-50/40 p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
                        Task B · Tactful Team Message
                      </span>
                      <span className="font-code rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                        {activeSample.tactPoints}/{activeSample.tactMax} pts
                      </span>
                    </div>
                    <p className="whitespace-pre-line rounded-lg bg-white p-3 text-xs leading-relaxed text-slate-700">
                      {activeSample.tactMessage || "(no response submitted)"}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {activeSample.tactCriteria.map((c) => (
                        <span
                          key={c.id}
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                            c.passed
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-rose-100 text-rose-800"
                          }`}
                        >
                          {c.passed ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                          {c.label}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeSample && spotlightRound === "round2" && (
                <div className="mt-4 space-y-4">
                  <div className="rounded-xl border border-teal-100 bg-teal-50/40 p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-teal-800">
                        Task C · Academic Paragraph &amp; APA In-Text
                      </span>
                      <span className="font-code rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-bold text-teal-900">
                        {activeSample.academicPoints}/{activeSample.academicMax} pts
                      </span>
                    </div>
                    <p className="whitespace-pre-line rounded-lg bg-white p-3 text-xs leading-relaxed text-slate-700">
                      {activeSample.academicParagraph || "(no response submitted)"}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {activeSample.academicCriteria.map((c) => (
                        <span
                          key={c.id}
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                            c.passed
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-rose-100 text-rose-800"
                          }`}
                        >
                          {c.passed ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                          {c.label}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                        Task D · APA 7th Reference Entry
                      </span>
                      <span className="font-code rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-900">
                        {activeSample.apaRefPoints}/{activeSample.apaRefMax} pts
                      </span>
                    </div>
                    <p className="font-code whitespace-pre-line rounded-lg bg-white p-3 text-xs leading-relaxed text-slate-700">
                      {activeSample.apaReference || "(no response submitted)"}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {activeSample.apaRefCriteria.map((c) => (
                        <span
                          key={c.id}
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                            c.passed
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-rose-100 text-rose-800"
                          }`}
                        >
                          {c.passed ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                          {c.label}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
