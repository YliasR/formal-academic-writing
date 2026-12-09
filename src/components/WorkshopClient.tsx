"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  LayoutDashboard,
  Loader2,
  Mail,
  PenLine,
  RotateCcw,
  Send,
  Sparkles,
  XCircle,
} from "lucide-react";
import { QUIZ_QUESTIONS, WRITING_PROMPTS } from "@/lib/curriculum";
import { GradedSubmission } from "@/lib/types";

type StepId = "formal" | "academic" | "writing" | "results";

function countWords(text: string): number {
  const t = text.trim();
  return t ? t.split(/\s+/).filter(Boolean).length : 0;
}

export function WorkshopClient() {
  const searchParams = useSearchParams();
  const querySession = (searchParams.get("session") || "").toUpperCase();

  const [step, setStep] = useState<StepId>("formal");
  const [studentId, setStudentId] = useState("");
  const [studentName, setStudentName] = useState("");
  const [sessionCode, setSessionCode] = useState(querySession || "CLASS1");

  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [academicParagraph, setAcademicParagraph] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [result, setResult] = useState<GradedSubmission | null>(null);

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
    } catch {
      setStudentId(`stu-${Date.now()}`);
    }
  }, [querySession]);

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
  const totalAnswered = formalAnswered + academicAnswered;

  function selectAnswer(questionId: string, optionId: string) {
    setQuizAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  }

  async function handleSubmit() {
    setSubmitError("");
    const trimmedName = studentName.trim();
    if (!trimmedName) {
      setSubmitError("Please enter your name at the top before submitting.");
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
          quizAnswers,
          emailSubject,
          emailBody,
          academicParagraph,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "Could not submit your answers.");
        return;
      }

      setResult(data.submission as GradedSubmission);
      setStep("results");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setSubmitError("Network error while submitting. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const tabs: { id: StepId; label: string; meta: string; disabled?: boolean }[] = [
    { id: "formal", label: "1. Formal Quiz", meta: `${formalAnswered}/${formalQuestions.length}` },
    { id: "academic", label: "2. Academic Quiz", meta: `${academicAnswered}/${academicQuestions.length}` },
    { id: "writing", label: "3. Writing Lab", meta: "2 tasks" },
    { id: "results", label: "4. Scorecard", meta: result ? `${result.totalScore}/100` : "Locked", disabled: !result },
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
          Quiz progress: <span className="font-semibold text-slate-900">{totalAnswered}/12</span> answered
        </div>
      </div>

      {/* Stepper Tabs */}
      <div className="mb-8 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {tabs.map((t) => {
          const active = step === t.id;
          return (
            <button
              key={t.id}
              type="button"
              disabled={t.disabled}
              onClick={() => {
                if (!t.disabled) {
                  setStep(t.id);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }
              }}
              className={`flex flex-col items-start rounded-xl border px-3.5 py-2.5 text-left transition ${
                active
                  ? "border-slate-900 bg-slate-900 text-white shadow-xs"
                  : t.disabled
                    ? "cursor-not-allowed border-slate-200 bg-slate-100/70 text-slate-400"
                    : "cursor-pointer border-[var(--border-soft)] bg-white text-slate-700 hover:border-slate-300"
              }`}
            >
              <span className="text-xs font-semibold">{t.label}</span>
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
      {/* STEP 1: FORMAL WRITING QUIZ                                           */}
      {/* ===================================================================== */}
      {step === "formal" && (
        <section className="space-y-6">
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-800">
              <Mail className="h-4 w-4" />
              <span>Part 1 of 3 · Formal Writing (30 Points)</span>
            </div>
            <h1 className="font-editorial mt-1 text-2xl font-semibold text-slate-900">
              Professional &amp; Workplace Communication Quiz
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Choose the strongest option for each workplace and university email scenario.
            </p>
          </div>

          <div className="space-y-5">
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

                  <div className="mt-4 space-y-2.5">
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

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => {
                setStep("academic");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-800"
            >
              <span>Continue to Academic Quiz</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      )}

      {/* ===================================================================== */}
      {/* STEP 2: ACADEMIC WRITING QUIZ                                         */}
      {/* ===================================================================== */}
      {step === "academic" && (
        <section className="space-y-6">
          <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-800">
              <GraduationCap className="h-4 w-4" />
              <span>Part 2 of 3 · Academic Writing (30 Points)</span>
            </div>
            <h1 className="font-editorial mt-1 text-2xl font-semibold text-slate-900">
              Research, Critical Analysis &amp; APA 7th Quiz
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Test your instincts on thesis statements, paraphrasing vs. plagiarism, coherence, and APA referencing.
            </p>
          </div>

          <div className="space-y-5">
            {academicQuestions.map((q, idx) => {
              const selected = quizAnswers[q.id];
              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-[var(--border-soft)] bg-white p-5 shadow-2xs sm:p-6"
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                      Question {idx + 7} · {q.points} pts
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

                  <div className="mt-4 space-y-2.5">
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

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => {
                setStep("formal");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Formal Quiz</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setStep("writing");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-800"
            >
              <span>Continue to Live Writing Lab</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      )}

      {/* ===================================================================== */}
      {/* STEP 3: LIVE WRITING LAB (AUTO-SCORED)                                */}
      {/* ===================================================================== */}
      {step === "writing" && (
        <section className="space-y-6">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-800">
              <PenLine className="h-4 w-4" />
              <span>Part 3 of 3 · Auto-Scored Writing Lab (40 Points)</span>
            </div>
            <h1 className="font-editorial mt-1 text-2xl font-semibold text-slate-900">
              Fix Two Real Writing Drafts
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Our rubric engine scores tone, structure, courtesy, critical balance, and APA 7th formatting immediately when you submit.
            </p>
          </div>

          {/* TASK A: FORMAL EMAIL */}
          <div className="rounded-2xl border border-[var(--border-soft)] bg-white p-6 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-slate-900">
                {WRITING_PROMPTS.email.title}
              </h2>
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800">
                20 points · Formal Writing
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {WRITING_PROMPTS.email.scenario}
            </p>

            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50/60 p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-rose-700">
                Original Informal Draft (Rewrite This)
              </div>
              <p className="font-code mt-1.5 text-sm text-rose-950">
                &ldquo;{WRITING_PROMPTS.email.badDraft}&rdquo;
              </p>
            </div>

            <div className="mt-4 rounded-xl bg-slate-50 p-4">
              <div className="text-xs font-semibold text-slate-700">
                Auto-Scoring Checklist:
              </div>
              <ul className="mt-1.5 grid gap-1 text-xs text-slate-600 sm:grid-cols-2">
                {WRITING_PROMPTS.email.checklistHints.map((hint) => (
                  <li key={hint} className="flex items-start gap-1.5">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                    <span>{hint}</span>
                  </li>
                ))}
              </ul>
            </div>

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
                  rows={8}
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

          {/* TASK B: ACADEMIC PARAGRAPH */}
          <div className="rounded-2xl border border-[var(--border-soft)] bg-white p-6 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-slate-900">
                {WRITING_PROMPTS.academic.title}
              </h2>
              <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
                20 points · Academic Writing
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

            <div className="mt-4 rounded-xl bg-slate-50 p-4">
              <div className="text-xs font-semibold text-slate-700">
                Auto-Scoring Checklist:
              </div>
              <ul className="mt-1.5 grid gap-1 text-xs text-slate-600 sm:grid-cols-2">
                {WRITING_PROMPTS.academic.checklistHints.map((hint) => (
                  <li key={hint} className="flex items-start gap-1.5">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-600" />
                    <span>{hint}</span>
                  </li>
                ))}
              </ul>
            </div>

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
                placeholder="Recent findings suggest that hybrid work models offer measurable benefits alongside collaboration trade-offs..."
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
              />
            </div>
          </div>

          {submitError && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          {totalAnswered < 12 && (
            <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>
                Heads up: you have answered {totalAnswered}/12 quiz questions. Unanswered questions count as 0 pts (you can still go back or submit now).
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setStep("academic");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Academic Quiz</span>
            </button>

            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-800 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Scoring &amp; Sending to Class Dashboard...</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span>Submit &amp; Auto-Score (100 pts)</span>
                </>
              )}
            </button>
          </div>
        </section>
      )}

      {/* ===================================================================== */}
      {/* STEP 4: INSTANT SCORECARD & RUBRIC BREAKDOWN                          */}
      {/* ===================================================================== */}
      {step === "results" && result && (
        <section className="space-y-6">
          {/* Score Hero */}
          <div className="rounded-2xl border border-[var(--border-soft)] bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Submitted to Live Class Dashboard ({result.sessionCode})</span>
                </div>
                <h1 className="font-editorial mt-3 text-3xl font-semibold text-slate-900">
                  Great work, {result.studentName}!
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  {result.totalScore >= 85
                    ? "Outstanding mastery of both formal workplace and academic writing conventions."
                    : result.totalScore >= 70
                      ? "Solid command of the fundamentals—check the highlighted tips below to push past 85."
                      : "Nice start! Review the detailed rubric checks below—you can revise and resubmit to boost your score."}
                </p>
              </div>

              <div className="flex flex-col items-center rounded-2xl bg-slate-900 px-7 py-5 text-white">
                <span className="text-xs uppercase tracking-wider text-slate-300">
                  Total Score
                </span>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className="text-4xl font-bold">{result.totalScore}</span>
                  <span className="text-sm text-slate-400">/ {result.maxScore}</span>
                </div>
              </div>
            </div>

            {/* 4-part Breakdown */}
            <div className="mt-6 grid gap-3 sm:grid-cols-4">
              <div className="rounded-xl bg-indigo-50/70 p-3.5">
                <div className="text-xs font-medium text-indigo-800">Formal Quiz</div>
                <div className="mt-1 text-xl font-bold text-indigo-950">
                  {result.formalQuizScore}
                  <span className="text-xs font-normal text-indigo-700">
                    /{result.formalQuizMax}
                  </span>
                </div>
              </div>
              <div className="rounded-xl bg-teal-50/70 p-3.5">
                <div className="text-xs font-medium text-teal-800">Academic Quiz</div>
                <div className="mt-1 text-xl font-bold text-teal-950">
                  {result.academicQuizScore}
                  <span className="text-xs font-normal text-teal-700">
                    /{result.academicQuizMax}
                  </span>
                </div>
              </div>
              <div className="rounded-xl bg-amber-50/70 p-3.5">
                <div className="text-xs font-medium text-amber-800">Email Makeover</div>
                <div className="mt-1 text-xl font-bold text-amber-950">
                  {result.emailScore.totalPoints}
                  <span className="text-xs font-normal text-amber-700">
                    /{result.emailScore.maxPoints}
                  </span>
                </div>
              </div>
              <div className="rounded-xl bg-emerald-50/70 p-3.5">
                <div className="text-xs font-medium text-emerald-800">Academic + APA</div>
                <div className="mt-1 text-xl font-bold text-emerald-950">
                  {result.academicScore.totalPoints}
                  <span className="text-xs font-normal text-emerald-700">
                    /{result.academicScore.maxPoints}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setStep("writing");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Revise &amp; Resubmit Writing</span>
              </button>
              <Link
                href={`/dashboard?session=${encodeURIComponent(result.sessionCode)}`}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>View Live Class Dashboard</span>
              </Link>
              <Link
                href="/reference"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <BookOpen className="h-4 w-4" />
                <span>30-Term Study Sheet</span>
              </Link>
            </div>
          </div>

          {/* Writing Lab Rubric Feedback */}
          <div className="grid gap-6 md:grid-cols-2">
            {[
              {
                title: "Task A: Formal Email Rubric",
                score: result.emailScore,
                badgeClass: "bg-indigo-50 text-indigo-800",
              },
              {
                title: "Task B: Academic + APA Rubric",
                score: result.academicScore,
                badgeClass: "bg-teal-50 text-teal-800",
              },
            ].map((block) => (
              <div
                key={block.title}
                className="rounded-2xl border border-[var(--border-soft)] bg-white p-5 shadow-2xs"
              >
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-base font-semibold text-slate-900">
                    {block.title}
                  </h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${block.badgeClass}`}
                  >
                    {block.score.totalPoints}/{block.score.maxPoints} pts
                  </span>
                </div>

                <div className="space-y-3">
                  {block.score.criteria.map((c) => (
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
                      <p className="mt-1 pl-5 leading-relaxed text-slate-600">
                        {c.feedback}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Quiz Answer Explanations */}
          <div className="rounded-2xl border border-[var(--border-soft)] bg-white p-6 shadow-2xs">
            <h2 className="text-lg font-semibold text-slate-900">
              Quiz Answer Review (12 Questions)
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              See why each answer is right—great prep for exams and project reports.
            </p>

            <div className="mt-4 space-y-3">
              {QUIZ_QUESTIONS.map((q, idx) => {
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
                        <span className="mr-1.5 font-bold">Q{idx + 1}.</span>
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
                        {pickedOpt ? `${pickedOpt.id.toUpperCase()}. ${pickedOpt.label}` : "No answer selected"}
                      </div>
                    )}
                    <div className="mt-1 text-xs text-emerald-900">
                      <strong>Best answer:</strong> {correctOpt?.id.toUpperCase()}. {correctOpt?.label}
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
