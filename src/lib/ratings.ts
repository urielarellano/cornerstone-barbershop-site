import type { Barber } from "./types";

/** Barbers with a Booksy rating. Two who share one page count once, so reviews aren't doubled. */
export function ratedBarbers<B extends Barber>(barbers: B[]) {
  const pages = new Set<string>();
  return barbers.flatMap((b) => {
    if (!b.booking_url || !b.rating || !b.review_count || pages.has(b.booking_url)) return [];
    pages.add(b.booking_url);
    return [{ ...b, booking_url: b.booking_url, rating: b.rating, review_count: b.review_count }];
  });
}

/** The whole shop's rating: every review counts the same, whoever it was for. */
export function shopRating(rated: { rating: number; review_count: number }[]) {
  const review_count = rated.reduce((sum, b) => sum + b.review_count, 0);
  if (!review_count) return null;
  return {
    rating: rated.reduce((sum, b) => sum + b.rating * b.review_count, 0) / review_count,
    review_count,
  };
}
