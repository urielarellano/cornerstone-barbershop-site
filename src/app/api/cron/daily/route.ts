import { timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";
import type { NextRequest } from "next/server";
import { syncBooksyRatings } from "@/lib/booksy";
import { secretClient } from "@/lib/supabase/server";

/** Called once a day. Updates each barber's Booksy rating and keeps the free database awake. */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const wanted = Buffer.from(`Bearer ${secret}`);
  if (!secret || given.length !== wanted.length || !timingSafeEqual(given, wanted)) {
    return Response.json({ error: "Not allowed" }, { status: 401 });
  }

  try {
    const result = await syncBooksyRatings(secretClient());
    revalidatePath("/");
    if (result.failed.length) console.error("Daily sync, not updated:", result.failed);
    return Response.json(result, { status: result.failed.length ? 502 : 200 });
  } catch (e) {
    console.error("Daily sync failed:", e);
    return Response.json({ error: "Sync failed" }, { status: 502 });
  }
}
