import { NextRequest, NextResponse } from "next/server";
import { gradeSubmission } from "@/lib/scorer";
import { normalizeSessionCode, saveSubmission } from "@/lib/storage";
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

    const graded = gradeSubmission({
      studentId,
      studentName,
      sessionCode,
      quizAnswers: body.quizAnswers && typeof body.quizAnswers === "object" ? body.quizAnswers : {},
      emailSubject: typeof body.emailSubject === "string" ? body.emailSubject.slice(0, 200) : "",
      emailBody: typeof body.emailBody === "string" ? body.emailBody.slice(0, 3000) : "",
      academicParagraph:
        typeof body.academicParagraph === "string" ? body.academicParagraph.slice(0, 3000) : "",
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
