import { auth, clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { logApiFailure } from "@/lib/server-error";
import { supabaseAdmin } from "@/lib/supabase-server";

const accountTables = [
  "contact_interactions", "job_application_events", "daily_missions", "offers",
  "career_contacts", "career_memories", "job_applications", "interview_sessions",
  "resume_reviews", "career_assessments", "roadmaps", "weekly_reports", "goals",
  "product_events", "product_feedback", "learning_progress", "referral_codes", "profiles",
] as const;

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const db = supabaseAdmin();
    const entries = await Promise.all(accountTables.map(async (table) => {
      const { data, error } = await db.from(table).select("*").eq("user_id", userId);
      if (error) throw error;
      return [table, data || []] as const;
    }));
    const invited = await db.from("referrals").select("*").eq("inviter_user_id", userId);
    const joined = await db.from("referrals").select("*").eq("invitee_user_id", userId);
    if (invited.error) throw invited.error;
    if (joined.error) throw joined.error;
    return new NextResponse(JSON.stringify({ exportedAt: new Date().toISOString(), userId, data: { ...Object.fromEntries(entries), referrals: [...(invited.data || []), ...(joined.data || [])] } }, null, 2), {
      headers: { "Content-Type": "application/json; charset=utf-8", "Content-Disposition": 'attachment; filename="careernova-data-export.json"', "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    const requestId = logApiFailure("/api/account", error);
    return NextResponse.json({ error: "Your data export could not be prepared. Please try again.", requestId }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const db = supabaseAdmin();
    for (const table of accountTables) {
      const { error } = await db.from(table).delete().eq("user_id", userId);
      if (error) throw error;
    }
    const { error: invitedError } = await db.from("referrals").delete().eq("inviter_user_id", userId);
    if (invitedError) throw invitedError;
    const { error: joinedError } = await db.from("referrals").delete().eq("invitee_user_id", userId);
    if (joinedError) throw joinedError;
    const client = await clerkClient();
    await client.users.deleteUser(userId);
    return NextResponse.json({ deleted: true });
  } catch (error) {
    const requestId = logApiFailure("/api/account", error);
    return NextResponse.json({ error: "Account deletion could not be completed. Please contact support with the reference below.", requestId }, { status: 500 });
  }
}
