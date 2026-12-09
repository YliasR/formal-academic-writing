import { NextRequest, NextResponse } from "next/server";
import { buildDashboardSummary } from "@/lib/analytics";
import { getLlmModelName, isLlmGraderEnabled } from "@/lib/llm-grader";
import {
  getStorageMode,
  getSubmissions,
  normalizeSessionCode,
  resetSession,
  seedDemoSubmissions,
} from "@/lib/storage";

export const dynamic = "force-dynamic";

const ADMIN_PIN = (process.env.DASHBOARD_ADMIN_PIN || "").trim();

export async function GET(req: NextRequest) {
  try {
    const sessionCode = normalizeSessionCode(req.nextUrl.searchParams.get("session"));
    const submissions = await getSubmissions(sessionCode);
    const summary = buildDashboardSummary(
      sessionCode,
      getStorageMode(),
      isLlmGraderEnabled(),
      getLlmModelName(),
      Boolean(ADMIN_PIN),
      submissions
    );
    return NextResponse.json(summary, { status: 200 });
  } catch (err) {
    console.error("Failed to fetch dashboard summary:", err);
    return NextResponse.json(
      { error: "Failed to load classroom dashboard data." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      session?: string;
      action?: string;
      pin?: string;
    };
    const sessionCode = normalizeSessionCode(body.session);

    if (ADMIN_PIN && body.pin !== ADMIN_PIN) {
      return NextResponse.json({ error: "Invalid presenter PIN." }, { status: 403 });
    }

    if (body.action === "seed-demo") {
      const added = await seedDemoSubmissions(sessionCode);
      return NextResponse.json({ ok: true, seeded: added, sessionCode });
    }

    return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  } catch (err) {
    console.error("Dashboard POST action error:", err);
    return NextResponse.json({ error: "Action failed." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const sessionCode = normalizeSessionCode(req.nextUrl.searchParams.get("session"));
    const pin = req.nextUrl.searchParams.get("pin") || "";

    if (ADMIN_PIN && pin !== ADMIN_PIN) {
      return NextResponse.json({ error: "Invalid presenter PIN." }, { status: 403 });
    }

    await resetSession(sessionCode);
    return NextResponse.json({ ok: true, sessionCode });
  } catch (err) {
    console.error("Failed to reset session:", err);
    return NextResponse.json({ error: "Failed to reset session." }, { status: 500 });
  }
}
