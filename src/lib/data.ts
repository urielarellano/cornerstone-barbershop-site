import "server-only";
import { withFallbacks } from "./admin-fields";
import { isConnected } from "./env";
import { cleanHours } from "./hours";
import { sample } from "./sample";
import { publicClient } from "./supabase/server";
import type { Barber, Faq, Hours, Photo, ReviewStats, Service, Testimonial } from "./types";

export type SiteData = {
  barbers: (Barber & { hours: Hours })[];
  services: Service[];
  photos: Photo[];
  testimonials: Testimonial[];
  faqs: Faq[];
  stats: ReviewStats;
};

export async function getSite() {
  if (!isConnected) return { content: withFallbacks({}), ...sample };

  const db = publicClient();
  const list = async <T>(table: string) => {
    const { data, error } = await db.from(table).select("*").order("sort_order");
    if (error) throw new Error(`${table}: ${error.message}`);
    return data as T[];
  };
  const single = async (table: string) => {
    const { data, error } = await db.from(table).select("*").eq("id", 1).single();
    if (error) throw new Error(`${table}: ${error.message}`);
    return data;
  };
  const allHours = async () => {
    const { data, error } = await db.from("barber_hours").select("*");
    if (error) throw new Error(`barber_hours: ${error.message}`);
    return new Map(data.map((r) => [r.barber_id as string, cleanHours(r.hours)]));
  };

  const [content, stats, hours, barbers, services, photos, testimonials, faqs] =
    await Promise.all([
      single("site_content"),
      single("review_stats"),
      allHours(),
      list<Barber>("barbers"),
      list<Service>("services"),
      list<Photo>("photos"),
      list<Testimonial>("testimonials"),
      list<Faq>("faqs"),
    ]);

  return {
    content: withFallbacks(content.content),
    stats: { ...stats, rating: Number(stats.rating) } as ReviewStats,
    barbers: barbers.map((b) => ({ ...b, hours: hours.get(b.id) ?? {} })),
    services,
    photos,
    testimonials,
    faqs,
  };
}
