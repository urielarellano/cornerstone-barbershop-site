import { timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";
import type { NextRequest } from "next/server";
import { withFallbacks } from "@/lib/admin-fields";
import { fetchBooksyRating } from "@/lib/booksy";
import { secretClient } from "@/lib/supabase/server";

/** Called once a day. Updates the Booksy rating and keeps the free database awake. */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const wanted = Buffer.from(`Bearer ${secret}`);
  if (!secret || given.length !== wanted.length || !timingSafeEqual(given, wanted)) {
    return Response.json({ error: "Not allowed" }, { status: 401 });
  }

  try {
    const db = secretClient();
    const { data, error } = await db.from("site_content").select("content").eq("id", 1).single();
    if (error) throw new Error(error.message);
    const stats = await fetchBooksyRating(withFallbacks(data.content).bookingUrl);
    const saved = await db
      .from("review_stats")
      .update({ ...stats, synced_at: new Date().toISOString() })
      .eq("id", 1);
    if (saved.error) throw new Error(saved.error.message);
    revalidatePath("/");
    return Response.json(stats);
  } catch (e) {
    console.error("Daily sync failed:", e);
    return Response.json({ error: "Sync failed" }, { status: 502 });
  }
}
