import { logApiFailure } from "@/lib/server-error";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase-server";
import { recordProductEvent } from "@/lib/product-events";

const schema = z.object({
  name: z.string().trim().min(1).max(100),
  age: z.number().int().min(13).max(120).nullable().default(null),
  country: z.string().trim().max(100).default(""),
  education: z.string().trim().max(120).default(""),
  currentRole: z.string().trim().max(160).default(""),
  experience: z.string().trim().max(80).default(""),
  dreamCareer: z.string().trim().max(200).default(""),
  skills: z.array(z.string().trim().max(80)).max(40).default([]),
  interests: z.array(z.string().trim().max(120)).max(30).default([]),
  weeklyHours: z.number().int().min(1).max(60).default(5),
  language: z.enum(["en", "ta", "hi", "te", "kn", "ml"]).optional(),
  theme: z.enum(["system", "light", "dark"]).optional(),
  notificationPreferences: z.object({ dailyPlan: z.boolean(), weeklyReview: z.boolean() }).optional(),
  privacyPreferences: z.object({ useCareerMemory: z.boolean() }).optional(),
});

const preferenceSchema = z.object({
  language: z.enum(["en", "ta", "hi", "te", "kn", "ml"]).optional(),
  theme: z.enum(["system", "light", "dark"]).optional(),
  notificationPreferences: z.object({ dailyPlan: z.boolean(), weeklyReview: z.boolean() }).optional(),
  privacyPreferences: z.object({ useCareerMemory: z.boolean() }).optional(),
}).refine((value) => Object.keys(value).length > 0, "Choose a preference to update.");

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data, error } = await supabaseAdmin()
      .from("profiles")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();
    if (error) throw error;

    return NextResponse.json({ profile: data });
  } catch (error) {
    const requestId = logApiFailure("/api/profile", error);
    return NextResponse.json(
      { error: "Profile could not be loaded. Please try again.", requestId },
      { status: 500 },
    );
  }
}

export async function PUT(req: Request) {
  let failingStatement = "Clerk authentication / request parsing";

  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = schema.parse(await req.json());
    failingStatement = "Initialize Supabase admin client";
    const db = supabaseAdmin();

    failingStatement = "SELECT profiles.user_id WHERE user_id = Clerk user ID";
    const { data: existing, error: existingError } = await db
      .from("profiles")
      .select("user_id,language,theme,notification_preferences,privacy_preferences")
      .eq("user_id", userId)
      .maybeSingle();
    if (existingError) throw existingError;

    failingStatement = "UPSERT profiles ON CONFLICT (user_id), RETURNING *";
    const { data, error } = await db
      .from("profiles")
      .upsert(
        {
          user_id: userId,
          display_name: body.name,
          age: body.age,
          country: body.country,
          education: body.education,
          current_role: body.currentRole,
          experience: body.experience,
          dream_career: body.dreamCareer,
          skills: body.skills,
          interests: body.interests,
          weekly_hours: body.weeklyHours,
          language: body.language || existing?.language || "en",
          theme: body.theme || existing?.theme || "system",
          notification_preferences: body.notificationPreferences || existing?.notification_preferences || { dailyPlan: true, weeklyReview: true },
          privacy_preferences: body.privacyPreferences || existing?.privacy_preferences || { useCareerMemory: true },
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" },
      )
      .select()
      .single();
    if (error) throw error;

    if (!existing) {
      await recordProductEvent(db, userId, "onboarding_completed", "/onboarding", "onboarding");
    }

    return NextResponse.json({ profile: data });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message || "Check the profile fields and try again." },
        { status: 400 },
      );
    }

    const requestId = logApiFailure("/api/profile", error);
    console.error(`[api/profile][${requestId}] PUT failed at: ${failingStatement}`);
    console.error(`[api/profile][${requestId}] Complete error object:`, error);

    return NextResponse.json(
      {
        error: `We could not save your profile. Please try again. Reference: ${requestId}`,
        requestId,
      },
      { status: 500 },
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const preferences = preferenceSchema.parse(await req.json());
    const update: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (preferences.language) update.language = preferences.language;
    if (preferences.theme) update.theme = preferences.theme;
    if (preferences.notificationPreferences) update.notification_preferences = preferences.notificationPreferences;
    if (preferences.privacyPreferences) update.privacy_preferences = preferences.privacyPreferences;
    const { data, error } = await supabaseAdmin().from("profiles").update(update).eq("user_id", userId).select("language,theme,notification_preferences,privacy_preferences").maybeSingle();
    if (error) throw error;
    if (!data) return NextResponse.json({ error: "Finish setting up your profile before saving preferences." }, { status: 404 });
    return NextResponse.json({ preferences: data });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: error.issues[0]?.message || "Choose valid profile settings." }, { status: 400 });
    const requestId = logApiFailure("/api/profile", error);
    return NextResponse.json({ error: "Your settings could not be saved. Please try again.", requestId }, { status: 500 });
  }
}
