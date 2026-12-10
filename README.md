# Formal & Academic Writing — 90-Minute Interactive Lecture & Workshop

A full **90-minute (1.5 hour)** university lecture & 2-round interactive workshop created by **Ylias & Wout**, deployed live at **`https://formal-academic-writing.vercel.app`**.

## What's Inside

- **2-Round Student Workshop (`/`, `/workshop` — 100 Points Total)**
  - **Round 1 — Formal Writing (50 pts):**
    - 8 workplace & university communication scenarios (24 pts).
    - *Task A (16 pts):* Formal Email Makeover (auto-scored on 6 rubric criteria).
    - *Task B (10 pts):* Tactful Teammate Message for a sensitive deadline conflict (auto-scored on 4 rubric criteria).
  - **Round 2 — Academic Writing & APA 7th (50 pts):**
    - 8 research, plagiarism, critical analysis & APA 7th questions (24 pts).
    - *Task C (16 pts):* Academic Paragraph Upgrade + In-Text APA 7th (auto-scored on 5 rubric criteria).
    - *Task D (10 pts):* Build a valid APA 7th Reference List entry from raw metadata (auto-scored on 4 rubric criteria).
  - Students submit Round 1 after Act 1 and Round 2 after Act 2; scores merge automatically into one combined 100-point score while keeping drafts saved locally across the mid-lecture break.
- **Live Projector Dashboard (`/dashboard`)**
  - Built-in **Classroom Countdown Timer** (`10m Lab`, `5m Break`, `3m Debrief`).
  - Auto-generated QR code + join link + customizable session codes (`CLASS1`).
  - Round 1 vs. Round 2 submission counts, Formal vs. Academic averages, 16-question accuracy heatmap, 4-task writing rubric pass rates, leaderboard with **Hide Names** projector privacy toggle, and a **2-Round Anonymous Writing Spotlight**.
- **30-Term Canvas Cheat Sheet (`/reference`)**
  - Searchable reference covering all **15 Formal Writing** and **15 Academic Writing** Canvas terminologies with Weak vs. Strong examples.
- **24-Slide 90-Minute Deck (`/slides`)**
  - [`slides/Formal-and-Academic-Writing-Ylias-Wout.pptx`](./slides/Formal-and-Academic-Writing-Ylias-Wout.pptx) — 24 widescreen slides with embedded timestamps, speaker notes, exact 50/50 speaking split (**24 min Ylias / 24 min Wout** + 42 min interactive labs & break), and scannable QR codes on Slides 12, 22, and 24.
  - [`slides/GEMINI_SLIDES_GUIDE.md`](./slides/GEMINI_SLIDES_GUIDE.md) — Copy-pasteable Gemini prompt + full 90-minute run-of-show and slide-by-slide speaker notes.

---

## Optional Free Gemini AI Grader

By default, all 4 writing tasks use the built-in deterministic rubric auto-scorer (zero API keys, instant).

To upgrade writing feedback with the **free Google AI Studio Gemini API**:
1. Create a free API key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey).
2. Add `GEMINI_API_KEY` to your Vercel project environment variables (and optionally `GEMINI_MODEL`, default `gemini-3.5-flash-lite` with automatic `gemini-3.6-flash` spillover on `429`) and redeploy.
3. Each round uses **1 single JSON call** (both tasks bundled together), defends against student prompt injection, and **automatically falls back to the deterministic rubric engine** if a free-tier rate limit (`429`) or timeout occurs—so class submissions never fail.

---

## Local Development & Scripts

```bash
npm install
npm run dev              # Local dev server (auto in-memory fallback if Redis env vars omitted)
npm run test:scorer      # Run unit assertions on all 16 quiz Qs + 4 writing auto-scorers
npm run slides:generate  # Regenerate the 24-slide .pptx deck with embedded QR codes
npm run build            # Verify production Next.js build
```
