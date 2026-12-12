import "server-only";

/**
 * Reads the rating and review count Booksy publishes for search engines
 * (JSON-LD) on a public business page. If Booksy changes its page this throws,
 * and the site keeps showing the last saved numbers.
 */
export async function fetchBooksyRating(pageUrl: string) {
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
