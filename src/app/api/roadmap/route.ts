import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-server";
import { logApiFailure } from "@/lib/server-error";

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data, error } = await supabaseAdmin()
      .from("roadmaps")
      .select("goal,horizon,roadmap,created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    return NextResponse.json({ roadmap: data });
  } catch (error) {
    const requestId = logApiFailure("/api/roadmap", error);
    return NextResponse.json({ error: "Could not load your saved roadmap.", requestId }, { status: 500 });
  }
}
