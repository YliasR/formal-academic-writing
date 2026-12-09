"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  LayoutDashboard,
  Loader2,
  Mail,
  MessageSquareHeart,
  PenLine,
  Quote,
  RotateCcw,
  Send,
  Sparkles,
  XCircle,
} from "lucide-react";
import { QUIZ_QUESTIONS, WRITING_PROMPTS } from "@/lib/curriculum";
import { GradedSubmission, WritingTaskScore } from "@/lib/types";

type TabId = "round1" | "round2" | "results";

function countWords(text: string): number {
  const t = text.trim();
  return t ? t.split(/\s+/).filter(Boolean).length : 0;
}

function RubricCard({
  title,
  score,
  badgeClass,
}: {
  title: string;
  score: WritingTaskScore;
  badgeClass: string;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border-soft)] bg-white p-5 shadow-2xs">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          {score.gradingEngine === "gemini" && (
            <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2 py-0.5 text-[10px] font-semibold text-violet-800">
              <Sparkles className="h-3 w-3" />
              Gemini AI
            </span>
          )}
        </div>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${badgeClass}`}>
          {score.totalPoints}/{score.maxPoints} pts
        </span>
      </div>
      {score.coachNote && (
        <p className="mb-3 rounded-xl border border-violet-200 bg-violet-50/60 px-3 py-2 text-xs leading-relaxed text-violet-950">
          <strong>AI Coach:</strong> {score.coachNote}
        </p>
      )}
      <div className="space-y-2.5">
        {score.criteria.map((c) => (
          <div
            key={c.id}
            className={`rounded-xl border p-3 text-xs ${
              c.passed
                ? "border-emerald-200 bg-emerald-50/50"
                : c.points > 0
                  ? "border-amber-200 bg-amber-50/50"
                  : "border-rose-200 bg-rose-50/50"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 font-semibold text-slate-900">
                {c.passed ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : (
                  <XCircle className="h-4 w-4 text-rose-500" />
                )}
                {c.label}
              </span>
              <span className="font-code font-bold text-slate-700">
                {c.points}/{c.maxPoints}
              </span>
            </div>
            <p className="mt-1 pl-5 leading-relaxed text-slate-600">{c.feedback}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function WorkshopClient() {
  const searchParams = useSearchParams();
  const querySession = (searchParams.get("session") || "").toUpperCase();

  const [tab, setTab] = useState<TabId>("round1");
  const [studentId, setStudentId] = useState("");
  const [studentName, setStudentName] = useState("");
  const [sessionCode, setSessionCode] = useState(querySession || "CLASS1");

  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [tactMessage, setTactMessage] = useState("");
  const [academicParagraph, setAcademicParagraph] = useState("");
  const [apaReference, setApaReference] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [result, setResult] = useState<GradedSubmission | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Restore saved session + drafts so students keep progress across the mid-lecture break
  useEffect(() => {
    try {
      let sid = localStorage.getItem("faw_student_id");
      if (!sid) {
        sid = `stu-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        localStorage.setItem("faw_student_id", sid);
      }
      setStudentId(sid);

      const savedName = localStorage.getItem("faw_student_name") || "";
      if (savedName) setStudentName(savedName);

      const savedSession = localStorage.getItem("faw_session_code") || "CLASS1";
      setSessionCode(querySession || savedSession);

      const rawDraft = localStorage.getItem("faw_draft_v2");
      if (rawDraft) {
        const d = JSON.parse(rawDraft);
        if (d.quizAnswers) setQuizAnswers(d.quizAnswers);
        if (typeof d.emailSubject === "string") setEmailSubject(d.emailSubject);
        if (typeof d.emailBody === "string") setEmailBody(d.emailBody);
        if (typeof d.tactMessage === "string") setTactMessage(d.tactMessage);
        if (typeof d.academicParagraph === "string") setAcademicParagraph(d.academicParagraph);
        if (typeof d.apaReference === "string") setApaReference(d.apaReference);
      }
    } catch {
      setStudentId(`stu-${Date.now()}`);
    } finally {
      setHydrated(true);
    }
  }, [querySession]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        "faw_draft_v2",
        JSON.stringify({
          quizAnswers,
          emailSubject,
          emailBody,
          tactMessage,
          academicParagraph,
          apaReference,
        })
      );
    } catch {
      // ignore
    }
  }, [
    hydrated,
    quizAnswers,
    emailSubject,
    emailBody,
    tactMessage,
    academicParagraph,
    apaReference,
  ]);

  const formalQuestions = useMemo(
    () => QUIZ_QUESTIONS.filter((q) => q.track === "formal"),
    []
  );
  const academicQuestions = useMemo(
    () => QUIZ_QUESTIONS.filter((q) => q.track === "academic"),
    []
  );

  const formalAnswered = formalQuestions.filter((q) => Boolean(quizAnswers[q.id])).length;
  const academicAnswered = academicQuestions.filter((q) => Boolean(quizAnswers[q.id])).length;

  function selectAnswer(questionId: string, optionId: string) {
    setQuizAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  }

  async function submitRound(round: "round1" | "round2") {
    setSubmitError("");
    const trimmedName = studentName.trim();
    if (!trimmedName) {
      setSubmitError("Please enter your name in the top bar before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      try {
        localStorage.setItem("faw_student_name", trimmedName);
        localStorage.setItem("faw_session_code", sessionCode);
      } catch {
        // ignore
      }

      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId,
          studentName: trimmedName,
          sessionCode,
          roundCompleted: round,
          quizAnswers,
          emailSubject,
          emailBody,
          tactMessage,
          academicParagraph,
          apaReference,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "Could not submit your answers.");
        return;
      }

      setResult(data.submission as GradedSubmission);
      setTab("results");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setSubmitError("Network error while submitting. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const tabs: { id: TabId; label: string; meta: string; disabled?: boolean }[] = [
    {
      id: "round1",
      label: "Round 1 · Formal (50 pts)",
      meta: result?.round1Done
        ? `Submitted · ${result.formalTotal}/50`
        : `${formalAnswered}/8 quiz + 2 writing tasks`,
    },
    {
      id: "round2",
      label: "Round 2 · Academic (50 pts)",
      meta: result?.round2Done
        ? `Submitted · ${result.academicTotal}/50`
        : `${academicAnswered}/8 quiz + 2 writing tasks`,
    },
    {
      id: "results",
      label: "My Scorecard",
      meta: result ? `${result.totalScore}/100 total` : "Submit a round first",
      disabled: !result,
    },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      {/* Compact Student Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-soft)] bg-white px-4 py-3 shadow-2xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label htmlFor="bar-name" className="text-xs font-medium text-slate-500">
              Participant:
            </label>
            <input
              id="bar-name"
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="Enter your name"
              maxLength={40}
              className="w-40 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
            Session: <span className="font-code font-semibold text-slate-900">{sessionCode}</span>
          </span>
        </div>

        <div className="text-xs font-medium text-slate-500">
          Drafts auto-saved locally
        </div>
      </div>

      {/* 3-Tab Round Switcher */}
      <div className="mb-8 grid gap-2 sm:grid-cols-3">
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              disabled={t.disabled}
              onClick={() => {
                if (!t.disabled) {
                  setTab(t.id);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }
              }}
              className={`flex flex-col items-start rounded-xl border px-4 py-3 text-left transition ${
                active
                  ? "border-slate-900 bg-slate-900 text-white shadow-xs"
                  : t.disabled
                    ? "cursor-not-allowed border-slate-200 bg-slate-100/70 text-slate-400"
                    : "cursor-pointer border-[var(--border-soft)] bg-white text-slate-700 hover:border-slate-300"
              }`}
            >
              <span className="text-xs font-semibold sm:text-sm">{t.label}</span>
              <span
                className={`mt-0.5 text-[11px] ${
                  active ? "text-slate-300" : "text-slate-500"
                }`}
              >
                {t.meta}
              </span>
            </button>
          );
        })}
      </div>

      {/* ===================================================================== */}
      {/* ROUND 1: FORMAL WRITING (8 Quiz Qs + Email Makeover + Tact Message)   */}
      {/* ===================================================================== */}
      {tab === "round1" && (
        <section className="space-y-6">
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-800">
              <Mail className="h-4 w-4" />
              <span>Workshop Round 1 · Formal Writing (50 Points)</span>
            </div>
            <h1 className="font-editorial mt-1 text-2xl font-semibold text-slate-900">
              Professional Communication Quiz &amp; Writing Lab
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Answer 8 workplace scenarios (24 pts) and complete 2 auto-scored writing tasks (26 pts). Submit Round 1 when finished—you will unlock Round 2 after Part 2 of the presentation!
            </p>
          </div>

          {/* 8 Formal Quiz Questions */}
          <div className="space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-indigo-800">
              Section 1A · Formal Writing Scenarios (8 Questions × 3 pts = 24 pts)
            </h2>
            {formalQuestions.map((q, idx) => {
              const selected = quizAnswers[q.id];
              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-[var(--border-soft)] bg-white p-5 shadow-2xs sm:p-6"
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
                      Question {idx + 1} · {q.points} pts
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {q.topicTags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-medium text-indigo-800"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="text-base font-medium leading-snug text-slate-900">
                    {q.prompt}
                  </p>
                  {q.snippet && (
                    <blockquote className="mt-3 rounded-xl border-l-4 border-indigo-300 bg-slate-50 px-4 py-3 text-sm italic text-slate-700">
                      {q.snippet}
                    </blockquote>
                  )}
                  <div className="mt-4 space-y-2">
                    {q.options.map((opt) => {
                      const isPicked = selected === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => selectAnswer(q.id, opt.id)}
                          className={`flex w-full cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${
                            isPicked
                              ? "border-indigo-700 bg-indigo-50/90 text-indigo-950 ring-1 ring-indigo-700"
                              : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold uppercase ${
                              isPicked
                                ? "bg-indigo-700 text-white"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {opt.id}
                          </span>
                          <span className="leading-relaxed">{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Section 1B: Formal Writing Tasks */}
          <div className="space-y-5 pt-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-indigo-800">
              Section 1B · Auto-Scored Formal Writing Lab (26 pts)
            </h2>

            {/* TASK A: FORMAL EMAIL */}
            <div className="rounded-2xl border border-[var(--border-soft)] bg-white p-6 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <PenLine className="h-4 w-4 text-indigo-700" />
                  <h3 className="text-lg font-semibold text-slate-900">
                    {WRITING_PROMPTS.email.title}
                  </h3>
                </div>
                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800">
                  16 points
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {WRITING_PROMPTS.email.scenario}
              </p>

              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50/60 p-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-rose-700">
                  Informal Draft to Rewrite
                </div>
                <p className="font-code mt-1.5 text-sm text-rose-950">
                  &ldquo;{WRITING_PROMPTS.email.badDraft}&rdquo;
                </p>
              </div>

              <ul className="mt-4 grid gap-1 rounded-xl bg-slate-50 p-4 text-xs text-slate-600 sm:grid-cols-2">
                {WRITING_PROMPTS.email.checklistHints.map((hint) => (
                  <li key={hint} className="flex items-start gap-1.5">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                    <span>{hint}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="email-subject"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Subject Line
                  </label>
                  <input
                    id="email-subject"
                    type="text"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    placeholder="e.g. Request for 3-Day Extension — Cloud Security Report"
                    maxLength={160}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="email-body"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Email Body &amp; Signature
                    </label>
                    <span className="text-xs text-slate-500">
                      {countWords(emailBody)} words (target: 45–150)
                    </span>
                  </div>
                  <textarea
                    id="email-body"
                    rows={7}
                    value={emailBody}
                    onChange={(e) => setEmailBody(e.target.value)}
                    placeholder={
                      "Dear Prof. Peeters,\n\nI am writing to request...\n\nKind regards,\nYour Name"
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
              </div>
            </div>

            {/* TASK B: TACTFUL TEAM MESSAGE */}
            <div className="rounded-2xl border border-[var(--border-soft)] bg-white p-6 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MessageSquareHeart className="h-4 w-4 text-amber-600" />
                  <h3 className="text-lg font-semibold text-slate-900">
                    {WRITING_PROMPTS.tact.title}
                  </h3>
                </div>
                <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                  10 points
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {WRITING_PROMPTS.tact.scenario}
              </p>

              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50/60 p-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-rose-700">
                  Hostile Draft (Rewrite With Tact)
                </div>
                <p className="mt-1.5 text-sm text-rose-950">
                  &ldquo;{WRITING_PROMPTS.tact.badDraft}&rdquo;
                </p>
              </div>

              <ul className="mt-4 grid gap-1 rounded-xl bg-slate-50 p-4 text-xs text-slate-600 sm:grid-cols-2">
                {WRITING_PROMPTS.tact.checklistHints.map((hint) => (
                  <li key={hint} className="flex items-start gap-1.5">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                    <span>{hint}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5">
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="tact-message"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Your Tactful Message to Jordan
                  </label>
                  <span className="text-xs text-slate-500">
                    {countWords(tactMessage)} words (target: 35–110)
                  </span>
                </div>
                <textarea
                  id="tact-message"
                  rows={5}
                  value={tactMessage}
                  onChange={(e) => setTactMessage(e.target.value)}
                  placeholder="Hi Jordan, I noticed the API authentication module is still open and our project demo is in 48 hours..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-100"
                />
              </div>
            </div>
          </div>

          {submitError && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <span className="text-xs text-slate-500">
              Round 1 quiz progress: <strong>{formalAnswered}/8</strong> answered
            </span>
            <button
              type="button"
              disabled={submitting}
              onClick={() => submitRound("round1")}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-800 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Scoring Round 1...</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span>Submit Round 1 · Formal (50 pts)</span>
                </>
              )}
            </button>
          </div>
        </section>
      )}

      {/* ===================================================================== */}
      {/* ROUND 2: ACADEMIC WRITING (8 Quiz Qs + Academic Paragraph + APA Ref)  */}
      {/* ===================================================================== */}
      {tab === "round2" && (
        <section className="space-y-6">
          <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-800">
              <GraduationCap className="h-4 w-4" />
              <span>Workshop Round 2 · Academic Writing &amp; APA 7th (50 Points)</span>
            </div>
            <h1 className="font-editorial mt-1 text-2xl font-semibold text-slate-900">
              Research, Critical Analysis &amp; APA 7th Lab
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Answer 8 academic research questions (24 pts) and complete 2 auto-scored APA writing tasks (26 pts). Submitting merges automatically with your Round 1 score!
            </p>
          </div>

          {/* 8 Academic Quiz Questions */}
          <div className="space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-teal-800">
              Section 2A · Academic Writing Scenarios (8 Questions × 3 pts = 24 pts)
            </h2>
            {academicQuestions.map((q, idx) => {
              const selected = quizAnswers[q.id];
              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-[var(--border-soft)] bg-white p-5 shadow-2xs sm:p-6"
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                      Question {idx + 9} · {q.points} pts
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {q.topicTags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-medium text-teal-800"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="text-base font-medium leading-snug text-slate-900">
                    {q.prompt}
                  </p>
                  <div className="mt-4 space-y-2">
                    {q.options.map((opt) => {
                      const isPicked = selected === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => selectAnswer(q.id, opt.id)}
                          className={`flex w-full cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${
                            isPicked
                              ? "border-teal-700 bg-teal-50/90 text-teal-950 ring-1 ring-teal-700"
                              : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold uppercase ${
                              isPicked
                                ? "bg-teal-700 text-white"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {opt.id}
                          </span>
                          <span className="leading-relaxed">{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Section 2B: Academic Writing Tasks */}
          <div className="space-y-5 pt-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-teal-800">
              Section 2B · Auto-Scored Academic &amp; APA Lab (26 pts)
            </h2>

            {/* TASK C: ACADEMIC PARAGRAPH */}
            <div className="rounded-2xl border border-[var(--border-soft)] bg-white p-6 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <PenLine className="h-4 w-4 text-teal-700" />
                  <h3 className="text-lg font-semibold text-slate-900">
                    {WRITING_PROMPTS.academic.title}
                  </h3>
                </div>
                <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
                  16 points
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {WRITING_PROMPTS.academic.scenario}
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-4">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-teal-800">
                    Source Fact Card (Cite in APA 7th)
                  </div>
                  <div className="mt-1.5 space-y-1 text-xs text-teal-950">
                    <div>
                      <strong>Author:</strong> {WRITING_PROMPTS.academic.sourceBox.author}
                    </div>
                    <div>
                      <strong>Year:</strong> {WRITING_PROMPTS.academic.sourceBox.year}
                    </div>
                    <div>
                      <strong>Finding:</strong> {WRITING_PROMPTS.academic.sourceBox.finding}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-4">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-rose-700">
                    Weak Casual Draft (Upgrade This)
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-rose-950">
                    &ldquo;{WRITING_PROMPTS.academic.badDraft}&rdquo;
                  </p>
                </div>
              </div>

              <ul className="mt-4 grid gap-1 rounded-xl bg-slate-50 p-4 text-xs text-slate-600 sm:grid-cols-2">
                {WRITING_PROMPTS.academic.checklistHints.map((hint) => (
                  <li key={hint} className="flex items-start gap-1.5">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-600" />
                    <span>{hint}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5">
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="academic-paragraph"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Your Academic Paragraph (2–4 sentences)
                  </label>
                  <span className="text-xs text-slate-500">
                    {countWords(academicParagraph)} words (target: 40–120)
                  </span>
                </div>
                <textarea
                  id="academic-paragraph"
                  rows={6}
                  value={academicParagraph}
                  onChange={(e) => setAcademicParagraph(e.target.value)}
                  placeholder="Recent research suggests that hybrid engineering teams experience measurable productivity gains alongside collaboration trade-offs..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
                />
              </div>
            </div>

            {/* TASK D: APA 7TH REFERENCE BUILDER */}
            <div className="rounded-2xl border border-[var(--border-soft)] bg-white p-6 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Quote className="h-4 w-4 text-emerald-700" />
                  <h3 className="text-lg font-semibold text-slate-900">
                    {WRITING_PROMPTS.apaRef.title}
                  </h3>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                  10 points
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {WRITING_PROMPTS.apaRef.scenario}
              </p>

              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
                <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Raw Article Metadata
                </div>
                <div className="grid gap-1.5 sm:grid-cols-2">
                  <div>
                    <strong>Author:</strong> {WRITING_PROMPTS.apaRef.rawMetadata.author}
                  </div>
                  <div>
                    <strong>Year:</strong> {WRITING_PROMPTS.apaRef.rawMetadata.year}
                  </div>
                  <div className="sm:col-span-2">
                    <strong>Article Title:</strong> {WRITING_PROMPTS.apaRef.rawMetadata.articleTitle}
                  </div>
                  <div>
                    <strong>Journal:</strong> {WRITING_PROMPTS.apaRef.rawMetadata.journal}
                  </div>
                  <div>
                    <strong>Vol / Issue / Pages:</strong> Vol. {WRITING_PROMPTS.apaRef.rawMetadata.volume}, Issue{" "}
                    {WRITING_PROMPTS.apaRef.rawMetadata.issue}, pp. {WRITING_PROMPTS.apaRef.rawMetadata.pages}
                  </div>
                  <div className="sm:col-span-2">
                    <strong>DOI:</strong>{" "}
                    <span className="font-code">{WRITING_PROMPTS.apaRef.rawMetadata.doi}</span>
                  </div>
                </div>
              </div>

              <ul className="mt-4 grid gap-1 rounded-xl bg-teal-50/50 p-4 text-xs text-slate-600 sm:grid-cols-2">
                {WRITING_PROMPTS.apaRef.checklistHints.map((hint) => (
                  <li key={hint} className="flex items-start gap-1.5">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                    <span>{hint}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5">
                <label
                  htmlFor="apa-reference"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Your Formatted APA 7th Reference Entry
                </label>
                <textarea
                  id="apa-reference"
                  rows={3}
                  value={apaReference}
                  onChange={(e) => setApaReference(e.target.value)}
                  placeholder="Surname, I. (Year). Sentence-case article title. Journal Name, Vol(Issue), pages. https://doi.org/..."
                  className="font-code w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
                />
              </div>
            </div>
          </div>

          {submitError && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <span className="text-xs text-slate-500">
              Round 2 quiz progress: <strong>{academicAnswered}/8</strong> answered
            </span>
            <button
              type="button"
              disabled={submitting}
              onClick={() => submitRound("round2")}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Scoring Round 2...</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span>Submit Round 2 · Academic (50 pts)</span>
                </>
              )}
            </button>
          </div>
        </section>
      )}

      {/* ===================================================================== */}
      {/* SCORECARD & RUBRIC BREAKDOWN                                          */}
      {/* ===================================================================== */}
      {tab === "results" && result && (
        <section className="space-y-6">
          <div className="rounded-2xl border border-[var(--border-soft)] bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>
                    Synced to Class Dashboard ({result.sessionCode}) ·{" "}
                    {result.round1Done && result.round2Done
                      ? "Both Rounds Complete"
                      : result.round1Done
                        ? "Round 1 Complete"
                        : "Round 2 Complete"}
                  </span>
                </div>
                <h1 className="font-editorial mt-3 text-3xl font-semibold text-slate-900">
                  Nice work, {result.studentName}!
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  {result.round1Done && !result.round2Done
                    ? "Round 1 is locked in! Check your rubric feedback below, then come back for Round 2 (Academic & APA 7th) after the break."
                    : result.totalScore >= 85
                      ? "Outstanding command of both formal workplace and academic writing."
                      : "Review your detailed rubric checks below—you can revise any task and resubmit to boost your score."}
                </p>
              </div>

              <div className="flex flex-col items-center rounded-2xl bg-slate-900 px-7 py-5 text-white">
                <span className="text-xs uppercase tracking-wider text-slate-300">
                  Combined Score
                </span>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className="text-4xl font-bold">{result.totalScore}</span>
                  <span className="text-sm text-slate-400">/ {result.maxScore}</span>
                </div>
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase text-indigo-800">
                    Round 1 · Formal Writing
                  </span>
                  <span className="font-code text-lg font-bold text-indigo-950">
                    {result.formalTotal}/{result.formalMax}
                  </span>
                </div>
                <div className="mt-1 text-xs text-indigo-900">
                  Quiz: {result.formalQuizScore}/{result.formalQuizMax} · Email:{" "}
                  {result.emailScore.totalPoints}/{result.emailScore.maxPoints} · Tact:{" "}
                  {result.tactScore.totalPoints}/{result.tactScore.maxPoints}
                </div>
              </div>

              <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase text-teal-800">
                    Round 2 · Academic &amp; APA 7th
                  </span>
                  <span className="font-code text-lg font-bold text-teal-950">
                    {result.academicTotal}/{result.academicMax}
                  </span>
                </div>
                <div className="mt-1 text-xs text-teal-900">
                  {result.round2Done ? (
                    <>
                      Quiz: {result.academicQuizScore}/{result.academicQuizMax} · Paragraph:{" "}
                      {result.academicScore.totalPoints}/{result.academicScore.maxPoints} · APA Ref:{" "}
                      {result.apaRefScore.totalPoints}/{result.apaRefScore.maxPoints}
                    </>
                  ) : (
                    "Not started yet — ready for Round 2 after Part 2 slides!"
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              {!result.round2Done && (
                <button
                  type="button"
                  onClick={() => {
                    setTab("round2");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
                >
                  <span>Go to Round 2 (Academic)</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setTab(result.round2Done ? "round2" : "round1");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Revise &amp; Resubmit</span>
              </button>
              <Link
                href={`/dashboard?session=${encodeURIComponent(result.sessionCode)}`}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>Live Class Dashboard</span>
              </Link>
              <Link
                href="/reference"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <BookOpen className="h-4 w-4" />
                <span>30-Term Guide</span>
              </Link>
            </div>
          </div>

          {/* Writing Lab Rubric Feedback (only shows completed rounds) */}
          <div className="grid gap-6 md:grid-cols-2">
            {result.round1Done && (
              <>
                <RubricCard
                  title="Task A · Formal Email Makeover"
                  score={result.emailScore}
                  badgeClass="bg-indigo-50 text-indigo-800"
                />
                <RubricCard
                  title="Task B · Tactful Team Message"
                  score={result.tactScore}
                  badgeClass="bg-amber-50 text-amber-800"
                />
              </>
            )}
            {result.round2Done && (
              <>
                <RubricCard
                  title="Task C · Academic Paragraph & APA"
                  score={result.academicScore}
                  badgeClass="bg-teal-50 text-teal-800"
                />
                <RubricCard
                  title="Task D · APA 7th Reference Entry"
                  score={result.apaRefScore}
                  badgeClass="bg-emerald-50 text-emerald-800"
                />
              </>
            )}
          </div>

          {/* Quiz Review (only reveals answers for rounds already submitted!) */}
          <div className="rounded-2xl border border-[var(--border-soft)] bg-white p-6 shadow-2xs">
            <h2 className="text-lg font-semibold text-slate-900">
              Quiz Answer Review
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Explanations unlock per round as you submit so Round 2 stays spoiler-free.
            </p>

            <div className="mt-4 space-y-3">
              {QUIZ_QUESTIONS.filter(
                (q) =>
                  (q.track === "formal" && result.round1Done) ||
                  (q.track === "academic" && result.round2Done)
              ).map((q) => {
                const qNum = Number(q.id.replace("q", ""));
                const pickedId = result.quizAnswers[q.id];
                const correct = result.quizBreakdown[q.id];
                const correctOpt = q.options.find((o) => o.id === q.correctOptionId);
                const pickedOpt = q.options.find((o) => o.id === pickedId);
                return (
                  <div
                    key={q.id}
                    className={`rounded-xl border p-4 text-sm ${
                      correct
                        ? "border-emerald-200 bg-emerald-50/30"
                        : "border-rose-200 bg-rose-50/30"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="font-medium text-slate-900">
                        <span className="mr-1.5 font-bold">Q{qNum}.</span>
                        {q.prompt}
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          correct
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {correct ? `+${q.points} pts` : "0 pts"}
                      </span>
                    </div>

                    {!correct && (
                      <div className="mt-2 text-xs text-rose-800">
                        <strong>Your answer:</strong>{" "}
                        {pickedOpt
                          ? `${pickedOpt.id.toUpperCase()}. ${pickedOpt.label}`
                          : "No answer selected"}
                      </div>
                    )}
                    <div className="mt-1 text-xs text-emerald-900">
                      <strong>Best answer:</strong> {correctOpt?.id.toUpperCase()}.{" "}
                      {correctOpt?.label}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {q.explanation}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
