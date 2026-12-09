import { NextRequest, NextResponse } from "next/server";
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

    // Merge with any previously submitted round for this student so Round 1 + Round 2 combine seamlessly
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
