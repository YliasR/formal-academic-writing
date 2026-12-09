export type Track = "formal" | "academic";

export interface ReferenceTerm {
  id: string;
  track: Track;
  term: string;
  summary: string;
  weakExample: string;
  strongExample: string;
  quickTip: string;
}

export interface QuizQuestion {
  id: string;
  track: Track;
  topicTags: string[];
  prompt: string;
  snippet?: string;
  options: {
    id: string;
    label: string;
  }[];
  correctOptionId: string;
  explanation: string;
  points: number;
}

export interface RubricCriterionResult {
  id: string;
  label: string;
  maxPoints: number;
  points: number;
  passed: boolean;
  feedback: string;
}

export interface WritingTaskScore {
  taskId: "email" | "academic";
  totalPoints: number;
  maxPoints: number;
  wordCount: number;
  criteria: RubricCriterionResult[];
}

export interface StudentSubmissionInput {
  studentId: string;
  studentName: string;
  sessionCode: string;
  quizAnswers: Record<string, string>;
  emailSubject: string;
  emailBody: string;
  academicParagraph: string;
}

export interface GradedSubmission {
  studentId: string;
  studentName: string;
  sessionCode: string;
  submittedAt: string;
  quizAnswers: Record<string, string>;
  quizBreakdown: Record<string, boolean>;
  formalQuizScore: number;
  formalQuizMax: number;
  academicQuizScore: number;
  academicQuizMax: number;
  emailSubject: string;
  emailBody: string;
  emailScore: WritingTaskScore;
  academicParagraph: string;
  academicScore: WritingTaskScore;
  totalScore: number;
  maxScore: number;
}

export interface QuestionStat {
  questionId: string;
  track: Track;
  shortTitle: string;
  topicTags: string[];
  correctCount: number;
  totalAttempts: number;
  accuracyPct: number;
}

export interface CriterionStat {
  taskId: "email" | "academic";
  criterionId: string;
  label: string;
  passCount: number;
  totalAttempts: number;
  passRatePct: number;
  avgPoints: number;
  maxPoints: number;
}

export interface DashboardSummary {
  sessionCode: string;
  storageMode: "redis" | "memory";
  requiresPinToReset: boolean;
  updatedAt: string;
  participantCount: number;
  averageTotal: number;
  medianTotal: number;
  averageFormalPct: number;
  averageAcademicPct: number;
  averageWritingPct: number;
  scoreBuckets: {
    label: string;
    range: string;
    count: number;
  }[];
  questionStats: QuestionStat[];
  criterionStats: CriterionStat[];
  leaderboard: {
    studentId: string;
    studentName: string;
    totalScore: number;
    formalQuizScore: number;
    academicQuizScore: number;
    emailPoints: number;
    academicPoints: number;
    submittedAt: string;
  }[];
  writingSamples: {
    studentId: string;
    studentName: string;
    emailSubject: string;
    emailBody: string;
    emailPoints: number;
    emailCriteria: RubricCriterionResult[];
    academicParagraph: string;
    academicPoints: number;
    academicCriteria: RubricCriterionResult[];
    submittedAt: string;
  }[];
}
