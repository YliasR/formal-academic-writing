import assert from "node:assert/strict";
import {
  gradeSubmission,
  scoreAcademicTask,
  scoreApaReferenceTask,
  scoreEmailTask,
  scoreTactTask,
} from "../src/lib/scorer";
import { QUIZ_QUESTIONS, REFERENCE_TERMS } from "../src/lib/curriculum";

// Verify full 30-term Canvas coverage & 16-question split
const formalTerms = REFERENCE_TERMS.filter((t) => t.track === "formal");
const academicTerms = REFERENCE_TERMS.filter((t) => t.track === "academic");
assert.equal(formalTerms.length, 15, "Expected 15 Formal Writing Canvas terms");
assert.equal(academicTerms.length, 15, "Expected 15 Academic Writing Canvas terms");
assert.equal(QUIZ_QUESTIONS.length, 16, "Expected 16 quiz questions (8 Formal + 8 Academic)");

// 1. Weak vs Strong Email (16 pts)
const weakEmail = scoreEmailTask(
  "URGENT!!!",
  "yo prof, cant make the deadline tmrw cuz i was super sick lol. can u give me like 3 more days?? thx, sam"
);
assert.ok(weakEmail.totalPoints <= 5, `Weak email scored too high: ${weakEmail.totalPoints}`);

const strongEmail = scoreEmailTask(
  "Request for 3-Day Extension — Cloud Security Report",
  `Dear Prof. Peeters,

I am writing to kindly request a three-day extension for the Cloud Security report due tomorrow. I have been unwell with the flu for the past two days and was unable to complete the final analysis section.

Would it be possible to submit the completed report by Friday at 23:59 instead? I apologize for any inconvenience and greatly appreciate your understanding.

Kind regards,
Ylias R.
2ITF Cloud & Cybersecurity`
);
assert.equal(strongEmail.totalPoints, 16, `Strong email should score 16/16, got ${strongEmail.totalPoints}`);

// 2. Weak vs Strong Tact Message (10 pts)
const weakTact = scoreTactTask(
  "Seriously Jordan you ALWAYS drop the ball. You're lazy and we're telling the prof!!"
);
assert.ok(weakTact.totalPoints <= 2, `Hostile tact message scored too high: ${weakTact.totalPoints}`);

const strongTact = scoreTactTask(
  "Hi Jordan, I noticed the API authentication module is still open and our project demo is in 48 hours. Are you running into any blockers I can help with? Let's hop on a 10-minute call today at 17:00 so we can divide what is left."
);
assert.equal(strongTact.totalPoints, 10, `Strong tact message should score 10/10, got ${strongTact.totalPoints}`);

// 3. Weak vs Strong Academic Paragraph (16 pts)
const weakAcademic = scoreAcademicTask(
  "I think remote work is obviously awesome for everyone. Everyone knows people get way more stuff done at home, as Sarah says in her cool 2024 paper. So companies should definitely let everyone work from home forever."
);
assert.ok(weakAcademic.totalPoints <= 5, `Weak academic draft scored too high: ${weakAcademic.totalPoints}`);

const strongAcademic = scoreAcademicTask(
  "Hybrid work arrangements present measurable productivity advantages alongside notable collaboration trade-offs. Specifically, hybrid engineering teams achieved a 14% increase in task completion, whereas cross-team mentoring declined by 22% (Vermeer, 2024). Consequently, these findings suggest that organizations should adopt structured hybrid policies rather than unrestricted remote work."
);
assert.equal(strongAcademic.totalPoints, 16, `Strong academic draft should score 16/16, got ${strongAcademic.totalPoints}`);

// 4. Weak vs Strong APA 7th Reference Entry (10 pts)
const weakApa = scoreApaReferenceTask("Pieter Janssens 2024 https://doi.org/10.5555/jcp.2024.082");
assert.ok(weakApa.totalPoints <= 4, `Weak APA reference scored too high: ${weakApa.totalPoints}`);

const strongApa = scoreApaReferenceTask(
  "Janssens, P. (2024). Zero-trust adoption in European hospitals. Journal of Cybersecurity Practice, 8(2), 112–129. https://doi.org/10.5555/jcp.2024.082"
);
assert.equal(strongApa.totalPoints, 10, `Strong APA reference should score 10/10, got ${strongApa.totalPoints}`);

// 5. Full perfect 2-round submission should score 100/100 (50 Formal + 50 Academic)
const perfectAnswers: Record<string, string> = {};
for (const q of QUIZ_QUESTIONS) {
  perfectAnswers[q.id] = q.correctOptionId;
}
const perfect = gradeSubmission({
  studentId: "test-1",
  studentName: "Test Student",
  sessionCode: "CLASS1",
  roundCompleted: "both",
  quizAnswers: perfectAnswers,
  emailSubject: "Request for 3-Day Extension — Cloud Security Report",
  emailBody: `Dear Prof. Peeters,

I am writing to request a three-day extension on the Cloud Security report due tomorrow because I have been ill with the flu over the past two days.

Could you please confirm whether submitting the report by Friday at 23:59 would be acceptable? Thank you very much for your understanding.

Kind regards,
Test Student`,
  tactMessage:
    "Hi Jordan, I noticed the API authentication module is still open and our group demo is in 48 hours. Are you running into any blockers? Let's have a 10-minute sync today at 17:00 so we can divide the remaining work.",
  academicParagraph:
    "Empirical data indicates that hybrid work models create competing outcomes for engineering organizations. While Vermeer (2024) documented a 14% rise in task completion across hybrid teams, cross-team mentoring declined by 22% over the same period. Therefore, leadership should weigh short-term productivity gains against long-term knowledge sharing.",
  apaReference:
    "Janssens, P. (2024). Zero-trust adoption in European hospitals. Journal of Cybersecurity Practice, 8(2), 112-129. https://doi.org/10.5555/jcp.2024.082",
});
assert.equal(perfect.formalTotal, 50, `Expected 50/50 Formal, got ${perfect.formalTotal}`);
assert.equal(perfect.academicTotal, 50, `Expected 50/50 Academic, got ${perfect.academicTotal}`);
assert.equal(perfect.totalScore, 100, `Expected 100/100 Total, got ${perfect.totalScore}`);

console.log(
  "All 90-min workshop assertions passed! (30 terms, 16 quiz Qs, 4 writing tasks = 50 Formal + 50 Academic = 100 pts)"
);
