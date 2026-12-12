import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Reads the rating and review count Booksy publishes for search engines
 * (JSON-LD) on a public business page. If Booksy changes its page this throws,
 * and the site keeps showing the last saved numbers.
 */
async function fetchBooksyRating(pageUrl: string) {
  const url = new URL(pageUrl);
  const isBooksy =
    url.hostname === "booksy.com" || url.hostname.endsWith(".booksy.com");
  if (url.protocol !== "https:" || !isBooksy) {
    throw new Error("The booking link has to be a https://booksy.com page.");
  }

  const res = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`Booksy answered with an error (${res.status}).`);
  return parseRating(await res.text());
}

/**
 * Updates every barber's rating from their own Booksy page. One page failing
 * doesn't stop the others. `db` has to be allowed to edit barbers.
 */
export async function syncBooksyRatings(db: SupabaseClient) {
  const { data, error } = await db.from("barbers").select("id, name, booking_url").order("sort_order");
  if (error) throw new Error(error.message);

  const updated: string[] = [];
  const failed: string[] = [];
  for (const b of data) {
    if (!b.booking_url) continue;
    try {
      const stats = await fetchBooksyRating(b.booking_url);
      const saved = await db
        .from("barbers")
        .update({ ...stats, synced_at: new Date().toISOString() })
        .eq("id", b.id)
        .select("id")
        .single();
      if (saved.error) throw new Error(saved.error.message);
      updated.push(`${b.name}: ${stats.rating.toFixed(1)} stars, ${stats.review_count} reviews.`);
    } catch (e) {
      failed.push(`${b.name}: ${e instanceof Error ? e.message : "Something went wrong."}`);
    }
  }
  return { updated, failed };
}

export function parseRating(html: string) {
  const blocks = html.matchAll(
    /<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g,
  );
  for (const [, json] of blocks) {
    let found;
    try {
      found = JSON.parse(json)?.aggregateRating;
    } catch {
      continue;
    }
    const rating = Number(found?.ratingValue);
    const review_count = Number(found?.reviewCount);
    if (rating > 0 && rating <= 5 && Number.isInteger(review_count) && review_count > 0) {
      return { rating, review_count };
    }
  }
  throw new Error("Couldn't find a rating on that Booksy page.");
}
