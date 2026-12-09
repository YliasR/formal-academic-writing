import assert from "node:assert/strict";
import { gradeSubmission, scoreAcademicTask, scoreEmailTask } from "../src/lib/scorer";
import { QUIZ_QUESTIONS, REFERENCE_TERMS } from "../src/lib/curriculum";

// Verify full 30-term Canvas coverage
const formalTerms = REFERENCE_TERMS.filter((t) => t.track === "formal");
const academicTerms = REFERENCE_TERMS.filter((t) => t.track === "academic");
assert.equal(formalTerms.length, 15, "Expected 15 Formal Writing Canvas terms");
assert.equal(academicTerms.length, 15, "Expected 15 Academic Writing Canvas terms");
assert.equal(QUIZ_QUESTIONS.length, 12, "Expected 12 quiz questions");

// 1. Weak email should score low
const weakEmail = scoreEmailTask(
  "URGENT!!!",
  "yo prof, cant make the deadline tmrw cuz i was super sick lol. can u give me like 3 more days?? thx, sam"
);
assert.ok(weakEmail.totalPoints <= 6, `Weak email scored too high: ${weakEmail.totalPoints}`);

// 2. Strong email should score full 20/20
const strongEmail = scoreEmailTask(
  "Request for 3-Day Extension — Cloud Security Report",
  `Dear Prof. Peeters,

I am writing to kindly request a three-day extension for the Cloud Security report due tomorrow. I have been unwell with the flu for the past two days and was unable to complete the final analysis section.

Would it be possible to submit the completed report by Friday at 23:59 instead? I apologize for any inconvenience and greatly appreciate your understanding.

Kind regards,
Ylias R.
2ITF Cloud & Cybersecurity`
);
assert.equal(strongEmail.totalPoints, 20, `Strong email should score 20/20, got ${strongEmail.totalPoints}`);

// 3. Weak academic paragraph should score low
const weakAcademic = scoreAcademicTask(
  "I think remote work is obviously awesome for everyone. Everyone knows people get way more stuff done at home, as Sarah says in her cool 2024 paper. So companies should definitely let everyone work from home forever."
);
assert.ok(weakAcademic.totalPoints <= 6, `Weak academic draft scored too high: ${weakAcademic.totalPoints}`);

// 4. Strong academic paragraph (parenthetical APA) should score 20/20
const strongAcademic = scoreAcademicTask(
  "Hybrid work arrangements present measurable productivity advantages alongside notable collaboration trade-offs. Specifically, hybrid engineering teams achieved a 14% increase in task completion, whereas cross-team mentoring declined by 22% (Vermeer, 2024). Consequently, these findings suggest that organizations should adopt structured hybrid policies rather than unrestricted remote work."
);
assert.equal(strongAcademic.totalPoints, 20, `Strong academic draft should score 20/20, got ${strongAcademic.totalPoints}`);

// 5. Narrative APA style should also earn full APA points
const narrativeAcademic = scoreAcademicTask(
  "Recent engineering research highlights a nuanced trade-off in flexible workplaces. Although Vermeer (2024) reports a 14% increase in task completion among hybrid teams, cross-team mentoring simultaneously dropped by 22%. This evidence indicates that companies should balance autonomy with deliberate mentorship structures."
);
assert.equal(narrativeAcademic.totalPoints, 20, `Narrative APA draft should score 20/20, got ${narrativeAcademic.totalPoints}`);

// 6. Full perfect submission should score 100/100
const perfectAnswers: Record<string, string> = {};
for (const q of QUIZ_QUESTIONS) {
  perfectAnswers[q.id] = q.correctOptionId;
}
const perfect = gradeSubmission({
  studentId: "test-1",
  studentName: "Test Student",
  sessionCode: "CLASS1",
  quizAnswers: perfectAnswers,
  emailSubject: "Request for 3-Day Extension — Cloud Security Report",
  emailBody: `Dear Prof. Peeters,

I am writing to request a three-day extension on the Cloud Security report due tomorrow because I have been ill with the flu over the past two days.

Could you please confirm whether submitting the report by Friday at 23:59 would be acceptable? Thank you very much for your understanding.

Kind regards,
Test Student`,
  academicParagraph:
    "Empirical data indicates that hybrid work models create competing outcomes for engineering organizations. While Vermeer (2024) documented a 14% rise in task completion across hybrid teams, cross-team mentoring declined by 22% over the same period. Therefore, leadership should weigh short-term productivity gains against long-term knowledge sharing.",
});
assert.equal(perfect.totalScore, 100, `Perfect submission should score 100, got ${perfect.totalScore}`);

console.log("All scorer & curriculum assertions passed! (30 terms, 12 questions, email + academic rubrics verified)");
