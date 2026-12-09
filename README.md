# Formal & Academic Writing — Interactive Class Workshop

An interactive web workshop, auto-scored writing lab, live projector results dashboard, 30-term Canvas study guide, and matching 16-slide presentation deck created by **Ylias & Wout**.

## What's Inside

- **Interactive Student Workshop (`/`, `/workshop`)**
  - **Part 1 — Formal Writing Quiz (30 pts):** 6 workplace & university communication scenarios.
  - **Part 2 — Academic Writing Quiz (30 pts):** 6 research, critical analysis, plagiarism & APA 7th questions.
  - **Part 3 — Auto-Scored Writing Lab (40 pts):**
    - *Task A:* Rewrite an informal email into a clear, courteous formal email (scored on 6 rubric criteria).
    - *Task B:* Upgrade a casual opinion paragraph using real source facts & APA 7th in-text citations (scored on 5 rubric criteria).
  - Instant per-criterion feedback + quiz explanations + ability to revise & resubmit.
- **Live Classroom Projector Dashboard (`/dashboard`)**
  - Auto-generated QR code + join link + customizable session codes (`CLASS1`, etc.).
  - Live 3-second polling, KPI cards, score distribution chart, Q1–Q12 accuracy heatmap, writing rubric pass rates, leaderboard (with **Hide Names** projector privacy toggle), and an **Anonymous Writing Spotlight** for live peer review.
  - Includes a **Load Demo Class** button to rehearse before presenting.
- **30-Term Canvas Cheat Sheet (`/reference`)**
  - Searchable, filterable reference covering all **15 Formal Writing** and **15 Academic Writing** Canvas terminologies with Weak vs. Strong examples.
- **Presentation Slides (`/slides`)**
  - [`slides/Formal-and-Academic-Writing-Ylias-Wout.pptx`](./slides/Formal-and-Academic-Writing-Ylias-Wout.pptx) — 16-slide widescreen PowerPoint / Google Slides deck with embedded speaker notes and an exact 50/50 alternating speaking split.
  - [`slides/GEMINI_SLIDES_GUIDE.md`](./slides/GEMINI_SLIDES_GUIDE.md) — Copy-pasteable Gemini master prompt + complete slide-by-slide blueprint and speaker notes.

---

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the student entry page, or [http://localhost:3000/dashboard](http://localhost:3000/dashboard) for the presenter dashboard.

> In local dev without Redis env vars, submissions automatically use an in-memory store so you can test everything immediately.

### Useful Scripts

```bash
npm run test:scorer      # Run unit assertions on the rubric auto-scorer
npm run slides:generate  # Regenerate slides/Formal-and-Academic-Writing-Ylias-Wout.pptx
npm run build            # Verify production Next.js build
```

---

## Deploying to Vercel (With Live Multi-Student Dashboard)

Because Vercel Functions are serverless, attach **Upstash Redis** so all classmates' submissions sync in real time on `/dashboard`:

1. Push/import this repo on [vercel.com](https://vercel.com) and click **Deploy**.
2. In your Vercel project, go to **Storage → Create Database → Upstash Redis** (free tier handles thousands of students easily) and connect it to the project.
   - This automatically sets `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` (or `KV_REST_API_URL` / `KV_REST_API_TOKEN`—both are supported).
3. *(Optional)* Add `DASHBOARD_ADMIN_PIN` in Vercel Environment Variables if you want to lock the Reset / Demo buttons on `/dashboard` during class.
4. Redeploy once so the env vars take effect, then verify `/dashboard` shows the green **`Upstash Redis · Live`** badge.
