import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase-server";
import { logApiFailure } from "@/lib/server-error";

const schema = z.object({
  title: z.string().trim().min(2).max(200),
  url: z.string().url().max(1000),
  status: z.enum(["saved", "started", "completed"]),
});
const allowedHosts = new Set(["coursera.org", "edx.org", "udemy.com", "youtube.com", "freecodecamp.org", "kaggle.com", "figma.com", "sqlbolt.com", "developer.mozilla.org", "startupschool.org", "lawsofux.com"]);
function safeCourseUrl(value: string) {
  try { const url = new URL(value); return url.protocol === "https:" && allowedHosts.has(url.hostname.replace(/^www\./, "")); }
  catch { return false; }
}
export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const db = supabaseAdmin();
    const [assessment, progress] = await Promise.all([
      db.from("career_assessments").select("result,created_at").eq("user_id", userId).eq("kind", "analysis").order("created_at", { ascending: false }).limit(1),
      db.from("learning_progress").select("*").eq("user_id", userId).order("updated_at", { ascending: false }),
    ]);
    if (assessment.error) throw assessment.error;
    if (progress.error) throw progress.error;
    return NextResponse.json({ recommendations: assessment.data?.[0]?.result?.courses || [], progress: progress.data || [] });
  } catch (error) {
    const requestId = logApiFailure("/api/learning", error);
    return NextResponse.json({ error: "Learning recommendations couldn’t be loaded. Please try again.", requestId }, { status: 500 });
  }
}
export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const body = schema.parse(await request.json());
    if (!safeCourseUrl(body.url)) return NextResponse.json({ error: "This course link isn’t on the approved learning list." }, { status: 400 });
    const courseKey = body.url.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 180);
    const { data, error } = await supabaseAdmin().from("learning_progress").upsert({
      user_id: userId, course_key: courseKey, title: body.title, url: body.url, status: body.status,
      completed_at: body.status === "completed" ? new Date().toISOString() : null, updated_at: new Date().toISOString(),
    }, { onConflict: "user_id,course_key" }).select("*").single();
    if (error) throw error;
    return NextResponse.json({ progress: data });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: error.issues[0]?.message || "Check the course details." }, { status: 400 });
    const requestId = logApiFailure("/api/learning", error);
    return NextResponse.json({ error: "Course progress couldn’t be saved. Please try again.", requestId }, { status: 500 });
  }
}
