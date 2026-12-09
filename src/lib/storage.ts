import { gradeSubmission } from "./scorer";
import { GradedSubmission } from "./types";

const REDIS_URL =
  process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || "";
const REDIS_TOKEN =
  process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "";

export function getStorageMode(): "redis" | "memory" {
  return REDIS_URL && REDIS_TOKEN ? "redis" : "memory";
}

export function normalizeSessionCode(raw?: string | null): string {
  const cleaned = (raw || "CLASS1")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, "")
    .slice(0, 20);
  return cleaned || "CLASS1";
}

function redisKey(sessionCode: string): string {
  return `faw:session:${normalizeSessionCode(sessionCode)}:submissions`;
}

const globalForMemory = globalThis as unknown as {
  __fawMemoryStore?: Map<string, Map<string, GradedSubmission>>;
};

function getMemoryStore(): Map<string, Map<string, GradedSubmission>> {
  if (!globalForMemory.__fawMemoryStore) {
    globalForMemory.__fawMemoryStore = new Map();
  }
  return globalForMemory.__fawMemoryStore;
}

async function redisCommand<T>(args: (string | number)[]): Promise<T> {
  const res = await fetch(REDIS_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${REDIS_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Upstash Redis error (${res.status}): ${text}`);
  }

  const data = (await res.json()) as { result: T; error?: string };
  if (data.error) {
    throw new Error(`Upstash Redis command error: ${data.error}`);
  }
  return data.result;
}

export async function getSubmissionById(
  sessionCode: string,
  studentId: string
): Promise<GradedSubmission | null> {
  const code = normalizeSessionCode(sessionCode);
  if (getStorageMode() === "redis") {
    const raw = await redisCommand<string | null>(["HGET", redisKey(code), studentId]);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as GradedSubmission;
    } catch {
      return null;
    }
  }
  return getMemoryStore().get(code)?.get(studentId) ?? null;
}

export async function saveSubmission(
  sessionCode: string,
  submission: GradedSubmission
): Promise<void> {
  const code = normalizeSessionCode(sessionCode);
  if (getStorageMode() === "redis") {
    const key = redisKey(code);
    await redisCommand(["HSET", key, submission.studentId, JSON.stringify(submission)]);
    await redisCommand(["EXPIRE", key, 60 * 60 * 24 * 14]);
    return;
  }

  const store = getMemoryStore();
  if (!store.has(code)) {
    store.set(code, new Map());
  }
  store.get(code)!.set(submission.studentId, submission);
}

export async function getSubmissions(sessionCode: string): Promise<GradedSubmission[]> {
  const code = normalizeSessionCode(sessionCode);
  if (getStorageMode() === "redis") {
    const key = redisKey(code);
    const result = await redisCommand<string[] | Record<string, string> | null>([
      "HVALS",
      key,
    ]);
    if (!result) return [];
    const values = Array.isArray(result) ? result : Object.values(result);
    const parsed: GradedSubmission[] = [];
    for (const raw of values) {
      try {
        const obj = JSON.parse(raw) as GradedSubmission;
        if (obj && obj.emailScore && obj.tactScore && obj.academicScore && obj.apaRefScore) {
          parsed.push(obj);
        }
      } catch {
        // Ignore legacy/malformed entries
      }
    }
    return parsed.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  }

  const store = getMemoryStore();
  const map = store.get(code);
  if (!map) return [];
  return Array.from(map.values()).sort((a, b) =>
    b.submittedAt.localeCompare(a.submittedAt)
  );
}

export async function resetSession(sessionCode: string): Promise<void> {
  const code = normalizeSessionCode(sessionCode);
  if (getStorageMode() === "redis") {
    await redisCommand(["DEL", redisKey(code)]);
    return;
  }
  getMemoryStore().delete(code);
}

export async function seedDemoSubmissions(sessionCode: string): Promise<number> {
  const code = normalizeSessionCode(sessionCode);
  const demoInputs = [
    {
      studentId: "demo-1",
      studentName: "Lotte V.",
      roundCompleted: "both" as const,
      quizAnswers: {
        q1: "c", q2: "b", q3: "a", q4: "c", q5: "c", q6: "b", q7: "b", q8: "b",
        q9: "c", q10: "c", q11: "b", q12: "c", q13: "b", q14: "c", q15: "a", q16: "c",
      },
      emailSubject: "Extension Request — Cloud Security Report (Lotte V.)",
      emailBody:
        "Dear Prof. Peeters,\n\nI am writing to request a three-day extension for the Cloud Security report currently due tomorrow. I have been unwell with the flu for the past two days and have been unable to finalize the vulnerability analysis.\n\nWould it be possible to submit the report by Friday at 23:59 instead? I apologize for the inconvenience and greatly appreciate your understanding.\n\nKind regards,\nLotte Vermeulen\n2ITF Cloud & Cybersecurity",
      tactMessage:
        "Hi Jordan, I noticed the API authentication module is still open and our group demo is in 48 hours. Are you running into any technical blockers? Let's hop on a quick 10-minute call today at 17:00 so we can divide the remaining tasks and stay on track.",
      academicParagraph:
        "Empirical research indicates that hybrid work models present measurable trade-offs for software engineering teams. Specifically, Vermeer (2024) found that hybrid teams achieved a 14% increase in task completion; however, cross-team mentoring simultaneously declined by 22%. Consequently, organizations should weigh short-term output gains against long-term knowledge transfer risks before mandating permanent remote policies.",
      apaReference:
        "Janssens, P. (2024). Zero-trust adoption in European hospitals. Journal of Cybersecurity Practice, 8(2), 112–129. https://doi.org/10.5555/jcp.2024.082",
    },
    {
      studentId: "demo-2",
      studentName: "Bram D.",
      roundCompleted: "both" as const,
      quizAnswers: {
        q1: "c", q2: "b", q3: "a", q4: "c", q5: "c", q6: "b", q7: "b", q8: "b",
        q9: "c", q10: "c", q11: "b", q12: "d", q13: "b", q14: "c", q15: "a", q16: "c",
      },
      emailSubject: "Request for 3-Day Extension on Cloud Security Report",
      emailBody:
        "Dear Professor Peeters,\n\nDue to severe flu symptoms over the past two days, I am unable to complete my Cloud Security report before tomorrow's deadline. Could you please grant a 3-day extension so that I may submit it on Friday?\n\nThank you very much for your time and consideration.\n\nBest regards,\nBram De Smet",
      tactMessage:
        "Hi Jordan, checking in on the API auth module since our project demo is due in 48 hours. Are you stuck on anything I can help unblock? Could we sync for 10 minutes tonight to review progress?",
      academicParagraph:
        "Hybrid work can improve engineering output, as evidenced by a 14% rise in task completion (Vermeer, 2024). Nevertheless, the same study reports a 22% drop in cross-team mentoring, which suggests that unrestricted remote policies may undermine onboarding and collaboration over time.",
      apaReference:
        "Janssens, P. (2024). Zero-Trust Adoption in European Hospitals. Journal of Cybersecurity Practice, 8(2), 112-129. https://doi.org/10.5555/jcp.2024.082",
    },
    {
      studentId: "demo-3",
      studentName: "Noor K.",
      roundCompleted: "both" as const,
      quizAnswers: {
        q1: "c", q2: "b", q3: "d", q4: "c", q5: "c", q6: "b", q7: "b", q8: "b",
        q9: "a", q10: "c", q11: "b", q12: "d", q13: "b", q14: "b", q15: "b", q16: "c",
      },
      emailSubject: "Cloud Security report deadline",
      emailBody:
        "Hi Prof. Peeters,\n\nI'm sorry to bother you, I was sick with the flu and can't finish the Cloud Security report by tomorrow. Could I possibly get 3 extra days to hand it in? Thank you for understanding.\n\nKind regards,\nNoor",
      tactMessage:
        "Hi Jordan, our demo is in 48 hours and the API module still isn't finished yet. Do you need help splitting up the remaining endpoints today?",
      academicParagraph:
        "Hybrid engineering teams showed a 14% increase in task completion according to (Sarah Vermeer, 2024). However, cross-team mentoring declined by 22%. Therefore, companies should consider balanced hybrid schedules.",
      apaReference:
        "Pieter Janssens (2024). Zero-trust adoption in European hospitals. Journal of Cybersecurity Practice, 8(2), 112-129.",
    },
    {
      studentId: "demo-4",
      studentName: "Senne M.",
      roundCompleted: "both" as const,
      quizAnswers: {
        q1: "b", q2: "b", q3: "a", q4: "c", q5: "a", q6: "b", q7: "a", q8: "b",
        q9: "c", q10: "a", q11: "a", q12: "b", q13: "b", q14: "c", q15: "c", q16: "b",
      },
      emailSubject: "Extension",
      emailBody:
        "Dear Prof. Peeters,\nI was sick with the flu so I cannot finish the report tomorrow. Please give me 3 more days so I can submit on Friday. Thanks!",
      tactMessage:
        "Jordan, the API auth module is still pending and the demo is in two days. Please let us know if you hit an issue so we can meet today.",
      academicParagraph:
        "I think remote work has pros and cons. Vermeer (2024) reports a 14% increase in task completion for hybrid teams, yet cross-team mentoring dropped by 22%, which indicates companies should carefully design remote policies.",
      apaReference:
        "Janssens, P. (2024). Zero-trust adoption in European hospitals. https://doi.org/10.5555/jcp.2024.082",
    },
    {
      studentId: "demo-5",
      studentName: "Jules T.",
      roundCompleted: "both" as const,
      quizAnswers: {
        q1: "c", q2: "c", q3: "a", q4: "a", q5: "c", q6: "a", q7: "c", q8: "a",
        q9: "b", q10: "b", q11: "b", q12: "a", q13: "a", q14: "b", q15: "d", q16: "c",
      },
      emailSubject: "URGENT!! Sick for report",
      emailBody:
        "Hey prof, i was super sick with the flu so i cant hand in the report tmrw. Can u give me 3 more days please? thx, Jules",
      tactMessage:
        "You always drop the ball Jordan!! Fix the API tonight or we're telling the prof.",
      academicParagraph:
        "Everyone knows remote work boosts task completion by 14%, as Sarah says in her 2024 paper. Companies should definitely let people work from home.",
      apaReference:
        "https://doi.org/10.5555/jcp.2024.082 by Pieter Janssens 2024",
    },
  ];

  for (const d of demoInputs) {
    const graded = gradeSubmission({
      ...d,
      sessionCode: code,
    });
    await saveSubmission(code, graded);
  }
  return demoInputs.length;
}
