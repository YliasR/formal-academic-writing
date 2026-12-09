import { NextRequest, NextResponse } from "next/server";
import {
  gradeRound1WithLlm,
  gradeRound2WithLlm,
  isLlmGraderEnabled,
} from "@/lib/llm-grader";
import { gradeSubmission } from "@/lib/scorer";
import {
  getSubmissionById,
  normalizeSessionCode,
  saveSubmission,
} from "@/lib/storage";
import { StudentSubmissionInput } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<StudentSubmissionInput>;

    const studentName = (body.studentName || "").trim().slice(0, 40);
    if (!studentName) {
      return NextResponse.json(
        { error: "Please enter your name or nickname before submitting." },
        { status: 400 }
      );
    }

    const sessionCode = normalizeSessionCode(body.sessionCode);
    const studentId =
      (body.studentId || "").trim().slice(0, 64) ||
      `stu-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const existing = await getSubmissionById(sessionCode, studentId);

    const incomingQuiz =
      body.quizAnswers && typeof body.quizAnswers === "object" ? body.quizAnswers : {};
    const mergedQuizAnswers: Record<string, string> = {
      ...(existing?.quizAnswers || {}),
      ...incomingQuiz,
    };

    const emailSubject =
      typeof body.emailSubject === "string" && body.emailSubject.trim()
        ? body.emailSubject.slice(0, 200)
        : existing?.emailSubject || "";
    const emailBody =
      typeof body.emailBody === "string" && body.emailBody.trim()
        ? body.emailBody.slice(0, 3000)
        : existing?.emailBody || "";
    const tactMessage =
      typeof body.tactMessage === "string" && body.tactMessage.trim()
        ? body.tactMessage.slice(0, 2000)
        : existing?.tactMessage || "";
    const academicParagraph =
      typeof body.academicParagraph === "string" && body.academicParagraph.trim()
        ? body.academicParagraph.slice(0, 3000)
        : existing?.academicParagraph || "";
    const apaReference =
      typeof body.apaReference === "string" && body.apaReference.trim()
        ? body.apaReference.slice(0, 1000)
        : existing?.apaReference || "";

    const roundCompleted =
      existing?.round1Done && body.roundCompleted === "round2"
        ? "both"
        : existing?.round2Done && body.roundCompleted === "round1"
          ? "both"
          : body.roundCompleted;

    // 1. Always compute deterministic rubric scores first (instant & guaranteed baseline)
    const graded = gradeSubmission({
      studentId,
      studentName,
      sessionCode,
      roundCompleted,
      quizAnswers: mergedQuizAnswers,
      emailSubject,
      emailBody,
      tactMessage,
      academicParagraph,
      apaReference,
    });

    // 2. If GEMINI_API_KEY is configured, upgrade ONLY the active round in 1 fast JSON call
    //    (preserves prior Gemini scores from the other round to save free-tier quota!)
    if (isLlmGraderEnabled()) {
      const activeRound = body.roundCompleted || "both";

      if (activeRound === "round1" || activeRound === "both") {
        const r1 = await gradeRound1WithLlm({
          emailSubject,
          emailBody,
          tactMessage,
          fallbackEmail: graded.emailScore,
          fallbackTact: graded.tactScore,
        });
        graded.emailScore = r1.emailScore;
        graded.tactScore = r1.tactScore;
      } else if (existing?.emailScore?.gradingEngine === "gemini") {
        graded.emailScore = existing.emailScore;
        graded.tactScore = existing.tactScore;
      }

      if (activeRound === "round2" || activeRound === "both") {
        const r2 = await gradeRound2WithLlm({
          academicParagraph,
          apaReference,
          fallbackAcademic: graded.academicScore,
          fallbackApaRef: graded.apaRefScore,
        });
        graded.academicScore = r2.academicScore;
        graded.apaRefScore = r2.apaRefScore;
      } else if (existing?.academicScore?.gradingEngine === "gemini") {
        graded.academicScore = existing.academicScore;
        graded.apaRefScore = existing.apaRefScore;
      }

      graded.formalTotal =
        graded.formalQuizScore +
        graded.emailScore.totalPoints +
        graded.tactScore.totalPoints;
      graded.academicTotal =
        graded.academicQuizScore +
        graded.academicScore.totalPoints +
        graded.apaRefScore.totalPoints;
      graded.totalScore = graded.formalTotal + graded.academicTotal;
    }

    await saveSubmission(sessionCode, graded);

    return NextResponse.json({ submission: graded }, { status: 200 });
  } catch (err) {
    console.error("Failed to grade/save submission:", err);
    return NextResponse.json(
      { error: "Could not save your submission. Please try again." },
      { status: 500 }
    );
  }
}
