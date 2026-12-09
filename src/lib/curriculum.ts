import { QuizQuestion, ReferenceTerm } from "./types";

export const REFERENCE_TERMS: ReferenceTerm[] = [
  // =========================================================================
  // FORMAL WRITING (All 15 Canvas Terminologies)
  // =========================================================================
  {
    id: "f-subject-line",
    track: "formal",
    term: "Subject Line Clarity",
    summary:
      "A concise, specific summary of the email's topic and action needed so the recipient knows why it matters before opening it.",
    weakExample: "Question / URGENT!!! / Cloud project",
    strongExample: "Request for 48-Hour Extension — Cloud Security Lab 4 (Ylias R.)",
    quickTip: "Aim for 5–10 words: [Action/Topic] — [Course or Context].",
  },
  {
    id: "f-salutations",
    track: "formal",
    term: "Appropriate Salutations",
    summary:
      "A respectful greeting matched to the recipient's title and your professional relationship.",
    weakExample: "Yo prof, / Hey guys, / To whom it may concern (when you know their name)",
    strongExample: "Dear Professor Peeters, / Dear Dr. Janssens, / Dear Admissions Committee,",
    quickTip: "Use title + surname until invited to use a first name.",
  },
  {
    id: "f-professional-tone",
    track: "formal",
    term: "Professional Tone",
    summary:
      "A calm, respectful, and objective attitude free from slang, sarcasm, emotional venting, or text-speak.",
    weakExample: "This deadline is super unfair and tbh nobody had enough time lol.",
    strongExample:
      "Given the overlapping exam schedule this week, several team members are concerned about meeting Friday's deadline.",
    quickTip: "Read it aloud: if it sounds like a Discord DM, tighten the register.",
  },
  {
    id: "f-conciseness",
    track: "formal",
    term: "Conciseness",
    summary:
      "Delivering complete information in the fewest necessary words by cutting filler and redundant phrasing.",
    weakExample:
      "I am writing this email in order to let you know that due to the fact that I was unwell, I am asking if it might possibly be okay to meet.",
    strongExample:
      "Because I was unwell yesterday, I would like to reschedule our meeting.",
    quickTip: "Replace wordy phrases like 'due to the fact that' with 'because'.",
  },
  {
    id: "f-purpose-statement",
    track: "formal",
    term: "Purpose Statement",
    summary:
      "An opening sentence that states immediately why you are writing, respecting the reader's time.",
    weakExample: "Hope you had a nice weekend! The weather was crazy right? Anyway...",
    strongExample:
      "I am writing to request feedback on our sprint retrospective report before Friday's submission.",
    quickTip: "Put your main point in the very first sentence.",
  },
  {
    id: "f-paragraph-structure",
    track: "formal",
    term: "Paragraph Structure",
    summary:
      "Organizing ideas into short, single-topic paragraphs (context, details, next steps) instead of one dense block of text.",
    weakExample: "One 14-line paragraph mixing greetings, background, three questions, and attachments.",
    strongExample:
      "Paragraph 1: Purpose. Paragraph 2: Key details or bullet points. Paragraph 3: Clear call to action.",
    quickTip: "Keep email paragraphs to 2–4 sentences max.",
  },
  {
    id: "f-formal-language",
    track: "formal",
    term: "Use of Formal Language",
    summary:
      "Choosing standard vocabulary and full verb forms instead of contractions, colloquialisms, or abbreviations.",
    weakExample: "Can't make it tmrw cuz my laptop's busted, thx!",
    strongExample:
      "I am unable to attend tomorrow's session due to a hardware failure. Thank you for your understanding.",
    quickTip: "Expand contractions (do not, cannot, I would) in high-stakes formal emails.",
  },
  {
    id: "f-politeness",
    track: "formal",
    term: "Politeness & Courtesy Phrases",
    summary:
      "Softening requests and showing appreciation with polite modals and gratitude without sounding overly apologetic.",
    weakExample: "Send me the slides by 5 PM.",
    strongExample:
      "Could you please share the slides by 5:00 PM? I would greatly appreciate your help.",
    quickTip: "Use modals ('Could you', 'Would it be possible') + specific thanks.",
  },
  {
    id: "f-active-passive",
    track: "formal",
    term: "Active vs. Passive Voice",
    summary:
      "Using active voice for clear accountability ('Our team deployed the patch') and passive voice strategically for tact or process focus ('The issue was resolved').",
    weakExample: "Mistakes were made by our group and the server was accidentally wiped by someone.",
    strongExample:
      "Our team identified the configuration error and restored the backup at 14:30.",
    quickTip: "Default to active voice for clarity; use passive voice selectively for diplomacy.",
  },
  {
    id: "f-cta",
    track: "formal",
    term: "Clear Call to Action",
    summary:
      "Ending with an unmistakable next step, owner, and deadline so the reader knows exactly what to do.",
    weakExample: "Let me know what you think whenever.",
    strongExample:
      "Could you confirm by Thursday at 12:00 whether submitting on Monday, 14 December is acceptable?",
    quickTip: "Specify WHO needs to do WHAT and BY WHEN.",
  },
  {
    id: "f-formatting",
    track: "formal",
    term: "Proper Formatting (Line Breaks & Spacing)",
    summary:
      "Using clean whitespace, blank lines between paragraphs, and bullet lists so busy readers can scan the email in seconds.",
    weakExample: "Dear Prof. Peeters,I am writing to ask...Also could we...Thanks,Alex",
    strongExample:
      "Greeting + blank line + short paragraphs + bullet list for multiple items + blank line + signature.",
    quickTip: "Use bullet points whenever listing 3+ items or questions.",
  },
  {
    id: "f-grammar-spelling",
    track: "formal",
    term: "Grammar and Spelling",
    summary:
      "Proofreading for spelling, punctuation, capitalization, and agreement errors that undermine credibility.",
    weakExample: "Their going to check if the servers is running good before the demo.",
    strongExample: "They are going to verify that the servers are running properly before the demo.",
    quickTip: "Always proofread names, dates, and homophones (their/there/they're).",
  },
  {
    id: "f-signature",
    track: "formal",
    term: "Email Signature",
    summary:
      "A consistent sign-off with your full name and identifying context (student ID, class group, or role).",
    weakExample: "- Sent from my iPhone",
    strongExample: "Kind regards,\nWout De Smet\n2ITF — Cloud & Cybersecurity | Student ID: r0912345",
    quickTip: "Include your full name and class/role so lecturers never have to guess who emailed.",
  },
  {
    id: "f-prompt-response",
    track: "formal",
    term: "Responding Promptly and Appropriately",
    summary:
      "Replying within 24–48 business hours—even with a brief holding reply if a full answer takes longer.",
    weakExample: "Ignoring an email for 6 days until you finish the entire task.",
    strongExample:
      "Thank you for your message. I am reviewing the logs now and will send a full update by tomorrow at 16:00.",
    quickTip: "A 2-sentence holding reply beats radio silence every time.",
  },
  {
    id: "f-tact",
    track: "formal",
    term: "Handling Sensitive Topics with Tact",
    summary:
      "Addressing conflict, mistakes, or bad news constructively by focusing on facts and solutions rather than blame.",
    weakExample: "You totally forgot to merge my branch and broke our entire presentation.",
    strongExample:
      "I noticed the latest branch changes were not included in the merge. Could we sync for 10 minutes today to align the final version?",
    quickTip: "Use neutral 'I noticed' statements and focus on the fix, not personal blame.",
  },

  // =========================================================================
  // ACADEMIC WRITING (All 15 Canvas Terminologies)
  // =========================================================================
  {
    id: "a-thesis",
    track: "academic",
    term: "Thesis Statement",
    summary:
      "A focused, arguable central claim (usually at the end of the introduction) that guides the entire paper.",
    weakExample: "This paper will talk about cybersecurity in hospitals.",
    strongExample:
      "Implementing zero-trust network segmentation reduces ransomware lateral movement in hospital networks more effectively than perimeter firewalls alone.",
    quickTip: "Test it: could a knowledgeable reader reasonably debate your claim?",
  },
  {
    id: "a-lit-review",
    track: "academic",
    term: "Literature Review",
    summary:
      "A critical synthesis of existing scholarly research that maps trends, debates, and the exact gap your work addresses.",
    weakExample: "Author A said X. Author B said Y. Author C said Z.",
    strongExample:
      "While Smith (2022) and Patel (2023) demonstrate gains in automated triage, neither evaluates latency constraints on low-power edge devices—the gap this study investigates.",
    quickTip: "Group sources by theme or debate, not one paragraph per paper.",
  },
  {
    id: "a-rq-hypothesis",
    track: "academic",
    term: "Research Question / Hypothesis",
    summary:
      "A specific, researchable question (and in empirical studies, a testable prediction) defining the scope of inquiry.",
    weakExample: "Is AI good for programmers?",
    strongExample:
      "RQ: To what extent does static-analysis integration reduce vulnerable AI-generated code in student repositories? H1: Integration reduces critical CWEs by at least 25%.",
    quickTip: "Make it specific, measurable, and scoped to a clear population or context.",
  },
  {
    id: "a-academic-tone",
    track: "academic",
    term: "Formal Academic Tone",
    summary:
      "Objective, precise, evidence-driven prose that uses cautious hedging ('suggests', 'indicates') instead of hype or personal bias.",
    weakExample: "Obviously, our results totally prove this algorithm is the best ever.",
    strongExample:
      "These findings suggest that the proposed algorithm outperforms the baseline under constrained memory conditions.",
    quickTip: "Avoid 'obviously', 'proves beyond doubt', contractions, and casual filler.",
  },
  {
    id: "a-structure",
    track: "academic",
    term: "Structure (Introduction, Body, Conclusion)",
    summary:
      "A predictable macro-architecture: Introduction (context -> gap -> thesis), Body (topic sentence -> evidence -> analysis), Conclusion (synthesis -> implications).",
    weakExample: "Introducing brand-new data and citations in the conclusion paragraph.",
    strongExample:
      "Intro frames the problem and thesis; body paragraphs each advance one claim; conclusion synthesizes meaning without new evidence.",
    quickTip: "Use PEEL/TEEL for body paragraphs: Point, Evidence, Explanation, Link.",
  },
  {
    id: "a-evidence-citations",
    track: "academic",
    term: "Use of Evidence & Citations",
    summary:
      "Backing every non-trivial claim with credible peer-reviewed studies, official data, or empirical results—properly attributed.",
    weakExample: "Most cyberattacks happen because employees are careless.",
    strongExample:
      "Human-element incidents—including phishing and credential misuse—accounted for 68% of recorded breaches (Verizon, 2024).",
    quickTip: "Rule of thumb: claim without evidence is just an opinion.",
  },
  {
    id: "a-paraphrasing-quoting",
    track: "academic",
    term: "Paraphrasing vs. Quoting",
    summary:
      "Paraphrasing restates an idea completely in your own structure and words (still cited!); quoting reproduces exact wording in quotation marks when precise phrasing matters.",
    weakExample: "Swapping 3 words with synonyms and dropping the citation.",
    strongExample:
      "Paraphrase most findings in your own syntax with a citation; reserve direct quotes (with page number) for definitions or memorable exact phrasing.",
    quickTip: "Close the source tab before writing your paraphrase—then add the citation.",
  },
  {
    id: "a-plagiarism",
    track: "academic",
    term: "Avoiding Plagiarism",
    summary:
      "Crediting all ideas, data, code, and wording borrowed from others—avoiding copy-paste, patchwriting, and uncredited AI or self-plagiarism.",
    weakExample: "Copying a paragraph structure sentence-for-sentence with minor word swaps (patchwriting).",
    strongExample:
      "Synthesize multiple sources in your own voice, mark any exact phrasing in quotes, and cite every borrowed idea or dataset.",
    quickTip: "Even a great paraphrase is plagiarism if you omit the citation.",
  },
  {
    id: "a-coherence",
    track: "academic",
    term: "Logical Flow & Coherence",
    summary:
      "Ordering paragraphs and sentences so each idea builds logically on the previous one without jarring leaps.",
    weakExample: "Jumping from cloud pricing to encryption standards and back to pricing.",
    strongExample:
      "Given-before-new: begin each sentence by anchoring to a known concept from the prior sentence before introducing the new claim.",
    quickTip: "Read only your topic sentences in sequence—they should read like a mini-outline.",
  },
  {
    id: "a-transitions",
    track: "academic",
    term: "Transition Sentences",
    summary:
      "Signposting bridges that explicitly show how two ideas relate (contrast, cause, addition, or consequence).",
    weakExample: "Paragraph 1 ends on speed. Paragraph 2 starts: 'Security is also a thing.'",
    strongExample:
      "While containerized deployments accelerate release cycles, they simultaneously expand the runtime attack surface.",
    quickTip: "Use relationship signals: However, Conversely, Consequently, Building on this...",
  },
  {
    id: "a-data-presentation",
    track: "academic",
    term: "Data Presentation (Tables & Graphs)",
    summary:
      "Displaying quantitative data visually with numbered captions, labeled axes/units, and body text that interprets the key takeaway.",
    weakExample: "Pasting an unlabeled Excel screenshot with 'See graph below' and zero explanation.",
    strongExample:
      "'As shown in Figure 2, p95 latency decreased by 38% after enabling edge caching'—paired with a clean labeled chart.",
    quickTip: "Tables are for exact values; graphs are for trends. Always interpret them in the prose.",
  },
  {
    id: "a-argument-dev",
    track: "academic",
    term: "Argument Development",
    summary:
      "Building a persuasive academic case step by step: claim, supporting evidence, reasoning/warrant, and addressing counterarguments.",
    weakExample: "Listing five facts that agree with you and ignoring contradictory studies.",
    strongExample:
      "Presenting the strongest counter-evidence honestly, then demonstrating why your thesis still holds within stated boundaries.",
    quickTip: "Addressing a counterargument makes your paper stronger, not weaker.",
  },
  {
    id: "a-critical-vs-summary",
    track: "academic",
    term: "Critical Analysis vs. Summary",
    summary:
      "Summary describes WHAT a source says; critical analysis evaluates HOW reliable it is, WHY it matters, and its limitations or implications.",
    weakExample: "Vermeer (2024) surveyed 200 engineers and found a 14% productivity increase.",
    strongExample:
      "Although Vermeer (2024) reports a 14% productivity gain, the reliance on self-reported tickets and a 22% drop in mentoring indicates the benefit may not generalize to junior teams.",
    quickTip: "Ask 'So what?' and 'What are the limits?' after every summary sentence.",
  },
  {
    id: "a-conclusion",
    track: "academic",
    term: "Conclusion & Implications",
    summary:
      "Synthesizing how your evidence answers the research question, acknowledging limitations, and stating practical or future-research implications.",
    weakExample: "In conclusion, formal writing is important. That is all I have to say.",
    strongExample:
      "Synthesizes core findings, notes sample-size limitations, and recommends concrete policy changes and longitudinal follow-up studies.",
    quickTip: "Zoom back out: answer 'Why does this matter beyond this single paper?'",
  },
  {
    id: "a-apa",
    track: "academic",
    term: "Proper APA Referencing (In-Text & Bibliography)",
    summary:
      "APA 7th edition pairs brief author-date in-text citations with complete, alphabetically ordered Reference list entries using hanging indents.",
    weakExample: "(Sarah Vermeer, 2024, p. 12, Journal of Remote Work) + bare URL in bibliography.",
    strongExample:
      "In-text: (Vermeer, 2024) or Vermeer (2024) | Reference: Vermeer, S. (2024). Hybrid engineering workflows. Journal of Applied IT, 12(3), 45–61. https://doi.org/10.xxxx",
    quickTip: "In-text = Surname + Year only (add p. # for direct quotes). Match every in-text citation 1-to-1 with the References list.",
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // =========================================================================
  // ROUND 1: FORMAL WRITING (8 Questions × 3 pts = 24 pts)
  // =========================================================================
  {
    id: "q1",
    track: "formal",
    topicTags: ["Subject Line Clarity", "Purpose Statement"],
    prompt:
      "You need to email your lecturer about a broken GitLab runner blocking Lab 3, which is due Friday. Which subject line is best?",
    options: [
      { id: "a", label: "URGENT HELP NEEDED!!!" },
      { id: "b", label: "Question about class" },
      { id: "c", label: "Lab 3 GitLab Runner Timeout — Cloud Platforms (Group 2B)" },
      { id: "d", label: "Hey prof our runner broke can you fix it before Friday please?" },
    ],
    correctOptionId: "c",
    explanation:
      "Option C is scannable, specific, and gives the exact course/context without spammy caps or cramming the entire email body into the subject line.",
    points: 3,
  },
  {
    id: "q2",
    track: "formal",
    topicTags: ["Appropriate Salutations", "Politeness & Courtesy Phrases"],
    prompt:
      "You are emailing Dr. Sofie Peeters for the first time to request an internship reference letter. Which opening is most appropriate?",
    options: [
      { id: "a", label: "Hey Sofie, I need a reference letter by Monday. Thanks!" },
      {
        id: "b",
        label:
          "Dear Dr. Peeters, I am writing to kindly ask whether you would be willing to provide a reference letter for my cybersecurity internship application.",
      },
      { id: "c", label: "To Whom It May Concern, Please send me a reference letter ASAP." },
      { id: "d", label: "Hi Prof!! Hope your week is going awesome, quick favor to ask :)" },
    ],
    correctOptionId: "b",
    explanation:
      "Option B uses the proper title and surname, states the purpose immediately, and frames the request politely using conditional phrasing ('would be willing').",
    points: 3,
  },
  {
    id: "q3",
    track: "formal",
    topicTags: ["Active vs. Passive Voice", "Conciseness"],
    prompt:
      "Which revision makes this bloated passive sentence concise and clear for a formal project update?",
    snippet:
      "\"Due to the fact that the firewall rules were misconfigured by our team, an outage was experienced by users for twenty minutes.\"",
    options: [
      {
        id: "a",
        label:
          "Because our team misconfigured the firewall rules, users experienced a 20-minute outage.",
      },
      {
        id: "b",
        label:
          "An outage of twenty minutes in duration was unfortunately experienced by end users as a result of firewall misconfigurations having been made.",
      },
      {
        id: "c",
        label: "Oops, we messed up the firewall and everything went down for 20 mins.",
      },
      {
        id: "d",
        label:
          "Due to the fact that a firewall issue occurred, twenty minutes of downtime happened.",
      },
    ],
    correctOptionId: "a",
    explanation:
      "Option A cuts 'due to the fact that' -> 'because', switches to crisp active voice, takes clear accountability, and halves the word count while staying formal.",
    points: 3,
  },
  {
    id: "q4",
    track: "formal",
    topicTags: ["Clear Call to Action", "Proper Formatting", "Paragraph Structure"],
    prompt:
      "Read this email excerpt sent to a project client. What is its BIGGEST formal-writing flaw?",
    snippet:
      "\"Dear Ms. Claes, We finished the prototype and tested the login page and also updated the database schema and fixed three CSS bugs. Let us know what you think whenever you have a chance. Kind regards, Alex\"",
    options: [
      { id: "a", label: "The salutation 'Dear Ms. Claes' is too informal." },
      { id: "b", label: "It uses active voice instead of passive voice." },
      {
        id: "c",
        label:
          "It lacks scannable formatting (bullet points) and has a vague call to action with no specific ask or deadline.",
      },
      { id: "d", label: "The email is too polite." },
    ],
    correctOptionId: "c",
    explanation:
      "Multiple updates should be scannable (short paragraphs or bullets), and 'whenever you have a chance' leaves the client unsure what decision is needed and by when.",
    points: 3,
  },
  {
    id: "q5",
    track: "formal",
    topicTags: ["Handling Sensitive Topics with Tact", "Professional Tone"],
    prompt:
      "A teammate missed two deadlines in a row, delaying your group deliverable. Which message handles this sensitive issue with the most tact?",
    options: [
      {
        id: "a",
        label:
          "You've let the team down twice now. If you don't finish your part tonight, we're emailing the lecturer.",
      },
      { id: "b", label: "Just ignore it and secretly redo their work yourself." },
      {
        id: "c",
        label:
          "Hi Sam, I noticed the API endpoints are still open and our submission is in 48 hours. Are you running into any blockers? Let's hop on a 10-minute call at 17:00 so we can divide what's left.",
      },
      {
        id: "d",
        label: "Everyone else finished on time so it's pretty obvious who is holding us back.",
      },
    ],
    correctOptionId: "c",
    explanation:
      "Tactful communication states the objective impact ('submission is in 48 hours'), avoids personal blame, asks about blockers, and proposes a concrete solution.",
    points: 3,
  },
  {
    id: "q6",
    track: "formal",
    topicTags: ["Use of Formal Language", "Grammar and Spelling"],
    prompt:
      "Which sentence is completely free of formal-language, grammar, and professionalism issues?",
    options: [
      {
        id: "a",
        label:
          "I cant attend the workshop tomorrow because their moving our exam room, thx in advance.",
      },
      {
        id: "b",
        label:
          "I am unable to attend tomorrow's workshop due to a rescheduled exam; could you please share any handouts afterward?",
      },
      {
        id: "c",
        label:
          "Me and my partner wont be there tomorrow, pls send the slides asap. — Sent from my iPhone",
      },
      { id: "d", label: "Your gonna need to excuse me tomorrow since its an exam conflict." },
    ],
    correctOptionId: "b",
    explanation:
      "Option B avoids contractions/slang, uses accurate grammar and punctuation, maintains a formal register, and includes a polite, specific request.",
    points: 3,
  },
  {
    id: "q7",
    track: "formal",
    topicTags: ["Responding Promptly and Appropriately"],
    prompt:
      "Your internship supervisor emails asking for a full security audit log, but compiling it will take you two days. What is the best formal response?",
    options: [
      {
        id: "a",
        label: "Wait two days and reply only once the entire audit report is finished.",
      },
      {
        id: "b",
        label:
          "Send a brief holding reply within a few hours acknowledging the request and giving a concrete delivery time (e.g., Thursday at 15:00).",
      },
      { id: "c", label: "Reply 'k on it' from your phone." },
      { id: "d", label: "Forward the email to a colleague without telling your supervisor." },
    ],
    correctOptionId: "b",
    explanation:
      "A 2-sentence holding reply within 24 hours shows reliability, sets clear expectations, and eliminates uncertainty while you complete the work.",
    points: 3,
  },
  {
    id: "q8",
    track: "formal",
    topicTags: ["Email Signature", "Purpose Statement"],
    prompt:
      "Which email signature gives a lecturer or recruiter the right identifying context without unnecessary clutter?",
    options: [
      { id: "a", label: "Cheers, Y. — Sent from my iPhone" },
      {
        id: "b",
        label:
          "Kind regards, | Wout De Smet | 2ITF Cloud & Cybersecurity — Student ID: r0912345",
      },
      {
        id: "c",
        label: "Thx!! (with a 6-line inspirational quote and 3 animated GIFs)",
      },
      { id: "d", label: "No closing or name—my email address already has my nickname in it." },
    ],
    correctOptionId: "b",
    explanation:
      "A strong student/professional signature pairs a formal closing with your full name and identifying context (class group, role, or student ID).",
    points: 3,
  },

  // =========================================================================
  // ROUND 2: ACADEMIC WRITING (8 Questions × 3 pts = 24 pts)
  // =========================================================================
  {
    id: "q9",
    track: "academic",
    topicTags: ["Thesis Statement"],
    prompt:
      "Which of the following is a strong, arguable academic thesis statement?",
    options: [
      {
        id: "a",
        label: "In this paper, I will discuss password managers and multi-factor authentication.",
      },
      { id: "b", label: "Cybersecurity is very important for companies in 2026." },
      {
        id: "c",
        label:
          "Mandatory hardware-key MFA reduces phishing-related account takeovers in universities significantly more than SMS-based verification, justifying its higher upfront cost.",
      },
      { id: "d", label: "Many students reuse passwords across websites." },
    ],
    correctOptionId: "c",
    explanation:
      "A strong thesis makes a specific, debatable claim with a clear stance and reasoning—not merely announcing a topic (A) or stating an undisputed fact (B, D).",
    points: 3,
  },
  {
    id: "q10",
    track: "academic",
    topicTags: ["Research Question / Hypothesis"],
    prompt:
      "Which Research Question (RQ) is properly scoped for an empirical bachelor thesis?",
    options: [
      { id: "a", label: "Is artificial intelligence good or bad for society?" },
      { id: "b", label: "Why do hackers exist?" },
      {
        id: "c",
        label:
          "To what extent does automated SAST scanning in CI/CD pipelines reduce high-severity OWASP vulnerabilities in undergraduate web projects?",
      },
      { id: "d", label: "What is Docker?" },
    ],
    correctOptionId: "c",
    explanation:
      "Option C is specific, measurable, open-ended ('To what extent...'), and scoped to a clear technology, metric, and population—unlike overly broad (A/B) or factual lookup (D) questions.",
    points: 3,
  },
  {
    id: "q11",
    track: "academic",
    topicTags: ["Literature Review", "Structure (Intro, Body, Conclusion)"],
    prompt:
      "What is the primary purpose of a Literature Review in an academic paper?",
    options: [
      {
        id: "a",
        label:
          "To list one isolated summary paragraph for every article you found on Google Scholar.",
      },
      {
        id: "b",
        label:
          "To synthesize existing studies by theme, evaluate debates/methods, and establish the research gap your paper addresses.",
      },
      {
        id: "c",
        label: "To include as many direct block quotes as possible to reach the word count.",
      },
      { id: "d", label: "To present your own newly collected survey results." },
    ],
    correctOptionId: "b",
    explanation:
      "A literature review synthesizes and connects prior research to show what is known, where studies disagree, and what gap motivates your own research question.",
    points: 3,
  },
  {
    id: "q12",
    track: "academic",
    topicTags: ["Paraphrasing vs. Quoting", "Avoiding Plagiarism"],
    prompt:
      "Original source (De Vries, 2023): \"Automated code scanners catch syntactic flaws rapidly, yet frequently miss business-logic vulnerabilities.\" Which student version avoids plagiarism properly?",
    options: [
      {
        id: "a",
        label:
          "Automated code scanners detect syntax bugs quickly, yet often miss business-logic flaws.",
      },
      {
        id: "b",
        label:
          "Automated code scanners catch syntactic flaws rapidly, yet frequently miss business-logic vulnerabilities (De Vries, 2023).",
      },
      {
        id: "c",
        label:
          "While static scanning tools excel at flagging syntax errors quickly, they remain limited when identifying flaws embedded in application logic (De Vries, 2023).",
      },
      {
        id: "d",
        label:
          "Automatic code scanners catch syntactic problems fast, yet commonly miss business-logic vulnerabilities (De Vries, 2023).",
      },
    ],
    correctOptionId: "c",
    explanation:
      "Option A omits the citation; B copies verbatim without quotation marks; D is patchwriting (same sentence skeleton with synonym swaps). Only C restructures the idea in original phrasing AND cites the source.",
    points: 3,
  },
  {
    id: "q13",
    track: "academic",
    topicTags: ["Logical Flow & Coherence", "Transition Sentences", "Formal Academic Tone"],
    prompt:
      "Paragraph 1 explains that serverless functions reduce idle hosting costs. Paragraph 2 introduces cold-start latency issues. Which transition sentence creates the best academic coherence?",
    options: [
      { id: "a", label: "Now let's talk about cold starts, which are super annoying." },
      {
        id: "b",
        label:
          "Despite these cost efficiencies, serverless architectures introduce cold-start latency that can degrade real-time responsiveness.",
      },
      { id: "c", label: "Cold starts are a thing in serverless computing." },
      { id: "d", label: "Additionally, serverless is bad because it is slow sometimes." },
    ],
    correctOptionId: "b",
    explanation:
      "Option B uses 'given-before-new' flow: it bridges back to the prior paragraph ('Despite these cost efficiencies') and introduces the contrasting focus in a formal academic register.",
    points: 3,
  },
  {
    id: "q14",
    track: "academic",
    topicTags: ["Critical Analysis vs. Summary", "Argument Development"],
    prompt:
      "Which sentence demonstrates CRITICAL ANALYSIS rather than mere summary?",
    options: [
      {
        id: "a",
        label: "Kowalski (2024) tested 15 university students using a phishing simulator.",
      },
      {
        id: "b",
        label: "In Kowalski's (2024) study, 60% of participants clicked the simulated link.",
      },
      {
        id: "c",
        label:
          "Although Kowalski (2024) reports a 60% click rate, the small sample of 15 first-year students limits generalizability to experienced IT staff.",
      },
      { id: "d", label: "Kowalski (2024) wrote a very interesting paper about phishing." },
    ],
    correctOptionId: "c",
    explanation:
      "Options A and B only summarize what happened, and D is subjective filler. Option C critically evaluates the methodology (sample size & population) and its impact on the claim.",
    points: 3,
  },
  {
    id: "q15",
    track: "academic",
    topicTags: ["Proper APA Referencing", "Data Presentation (Tables & Graphs)"],
    prompt:
      "Which option correctly pairs an APA 7th edition in-text citation (for a paraphrase) with proper data-presentation practice?",
    options: [
      {
        id: "a",
        label:
          "As shown in Figure 1, phishing click rates dropped by 41% after quarterly drills (Janssens & Vermeulen, 2024).",
      },
      { id: "b", label: "See the graph below (Janssens and Vermeulen, 2024, Journal of InfoSec)." },
      { id: "c", label: "Click rates dropped 41% according to (Pieter Janssens, 2024)." },
      { id: "d", label: "Figure 1 shows the results (https://journal-infosec.org/article/123)." },
    ],
    correctOptionId: "a",
    explanation:
      "In APA 7th parenthetical citations, use surnames only with '&' and year: (Janssens & Vermeulen, 2024)—never first names, journal titles, or raw URLs. It also interprets Figure 1 directly in the text.",
    points: 3,
  },
  {
    id: "q16",
    track: "academic",
    topicTags: ["Conclusion & Implications", "Structure (Intro, Body, Conclusion)"],
    prompt:
      "Which mistake should you AVOID when writing the Conclusion of an academic paper?",
    options: [
      {
        id: "a",
        label: "Synthesizing how your findings answer the original research question.",
      },
      {
        id: "b",
        label: "Acknowledging limitations of your methodology and suggesting future research.",
      },
      {
        id: "c",
        label: "Introducing brand-new statistics and uncited arguments not discussed in the body.",
      },
      {
        id: "d",
        label: "Highlighting practical implications for industry practitioners.",
      },
    ],
    correctOptionId: "c",
    explanation:
      "A conclusion synthesizes existing findings, notes limitations, and outlines implications—it should never ambush the reader with brand-new data or fresh arguments.",
    points: 3,
  },
];

export const WRITING_PROMPTS = {
  email: {
    id: "email" as const,
    title: "Task A: Formal Email Makeover",
    maxPoints: 16,
    scenario:
      "You were ill with the flu for the past two days and cannot finish your Cloud Security report before tomorrow's 23:59 deadline. Rewrite the draft below into a concise, polite, professional email to Prof. Peeters requesting a 3-day extension.",
    badDraft:
      "yo prof, cant make the deadline tmrw cuz i was super sick lol. can u give me like 3 more days?? thx, sam",
    checklistHints: [
      "Specific Subject Line (3–14 words, no ALL CAPS / !!!)",
      "Formal salutation (e.g., Dear Prof. Peeters,)",
      "Zero slang, text-speak, or casual contractions",
      "Clear purpose + polite courtesy phrasing",
      "Specific Call to Action (proposed new date/3 days) + clean paragraph breaks",
      "Formal closing + your name on its own line",
    ],
  },
  tact: {
    id: "tact" as const,
    title: "Task B: Tactful Team Message (Sensitive Topic)",
    maxPoints: 10,
    scenario:
      "Your group project demo is in 48 hours, and your teammate Jordan has missed two agreed deadlines on the API authentication module. Write a short, tactful message (35–110 words) addressing the delay constructively without personal attacks.",
    badDraft:
      "Seriously Jordan you ALWAYS drop the ball. Everybody else did their job and now we're gonna fail because you're lazy. Fix the API tonight or we're telling the prof.",
    checklistHints: [
      "Neutral, blame-free framing ('I noticed...', 'The API module is still open...')—zero attacks/insults",
      "State the objective shared impact (demo in 48 hours / submission deadline)",
      "Ask constructively about blockers or offer a concrete solution (e.g., quick sync / split tasks)",
      "Professional, calm tone without all-caps yelling or slang",
    ],
  },
  academic: {
    id: "academic" as const,
    title: "Task C: Academic Paragraph & APA 7th In-Text",
    maxPoints: 16,
    scenario:
      "Upgrade the informal opinion draft below into a tight 2–4 sentence academic paragraph using the source fact card. Keep it objective, critically balanced, and properly cited in APA 7th edition.",
    sourceBox: {
      author: "Sarah Vermeer",
      year: "2024",
      finding:
        "Hybrid engineering teams achieved a 14% increase in task completion, while cross-team mentoring declined by 22%.",
    },
    badDraft:
      "I think remote work is obviously awesome for everyone. Everyone knows people get way more stuff done at home, as Sarah says in her cool 2024 paper. So companies should definitely let everyone work from home forever.",
    checklistHints: [
      "Objective academic tone (remove 'I think', 'obviously', 'awesome', 'forever', contractions)",
      "Include BOTH figures accurately (14% completion gain & 22% mentoring drop)",
      "Show critical balance & hedging ('Although', 'However', 'suggests', 'indicates')",
      "Correct APA 7th in-text citation: (Vermeer, 2024) or Vermeer (2024)",
      "2–5 clean, coherent sentences (~40–130 words)",
    ],
  },
  apaRef: {
    id: "apaRef" as const,
    title: "Task D: Build a Valid APA 7th Reference Entry",
    maxPoints: 10,
    scenario:
      "Convert the raw journal article metadata below into ONE properly formatted APA 7th edition Reference List (bibliography) entry.",
    rawMetadata: {
      author: "Pieter Janssens",
      year: "2024",
      articleTitle: "Zero-trust adoption in European hospitals",
      journal: "Journal of Cybersecurity Practice",
      volume: "8",
      issue: "2",
      pages: "112–129",
      doi: "https://doi.org/10.5555/jcp.2024.082",
    },
    checklistHints: [
      "Author format: Surname, Initial. -> Janssens, P.",
      "Year in parentheses followed by a period -> (2024).",
      "Sentence-case article title ending with a period (capitalize first word & proper nouns like European)",
      "Journal name, volume(issue), pages, and full https://doi.org/... link",
    ],
  },
};
