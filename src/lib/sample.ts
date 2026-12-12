import type { SiteData } from "./data";

/** Shown only until Supabase is connected. Mirrors the starter rows in supabase/01-schema.sql. */
export const sample: SiteData = {
  stats: { rating: 5, review_count: 64 },
  barbers: [
    {
      id: "1",
      name: "Emiliano Arteaga",
      title: "Owner and barber",
      bio: "Placeholder bio. Two or three sentences in Emiliano's own words: how he started cutting, what he likes doing most, and what a first visit is like.",
      photo_path: null,
      booking_url: "https://booksy.com/en-us/1728394_emilianos_barber-shop_120944_mendota",
      instagram_url: null,
      is_visible: true,
      sort_order: 1,
      hours: {
        1: [["09:00", "14:00"], ["15:00", "19:00"]],
        2: [["08:00", "18:30"]],
        3: [["08:00", "18:30"]],
        4: [["08:00", "18:30"]],
        5: [["08:00", "18:30"]],
      },
    },
    {
      id: "2",
      name: "Second barber",
      title: "Barber",
      bio: "Placeholder bio. Name, photo, booking link and Instagram to come.",
      photo_path: null,
      booking_url: null,
      instagram_url: null,
      is_visible: true,
      sort_order: 2,
      hours: {},
    },
  ],
  services: [
    { id: "1", name: "Men's haircut", description: "", price_cents: 2500, price_is_from: false, duration_min: 50, barber_id: "1" },
    { id: "2", name: "Haircut and beard", description: "", price_cents: 3000, price_is_from: false, duration_min: 65, barber_id: "1" },
    { id: "3", name: "Kids haircut", description: "13 and younger", price_cents: 2000, price_is_from: false, duration_min: 50, barber_id: "1" },
    { id: "4", name: "Beard or lining", description: "", price_cents: 1500, price_is_from: false, duration_min: 30, barber_id: "1" },
    { id: "5", name: "After-hours haircut", description: "Message Emiliano directly to set it up", price_cents: 3500, price_is_from: true, duration_min: 30, barber_id: "1" },
  ],
  photos: [],
  testimonials: [
    { id: "1", author: "Oziel", quote: "Great cut, really happy with how it turned out!", is_featured: true },
    { id: "2", author: "Curtis", quote: "extremely professional and detailed highly recommended.", is_featured: false },
    { id: "3", author: "Manny", quote: "100% recommend", is_featured: false },
  ],
  faqs: [
    { id: "1", question: "How do I book?", answer: "Pick a service and a time on Booksy. The Book buttons on this page take you straight there." },
    { id: "2", question: "Do you cut kids' hair?", answer: "Yes. There is a kids haircut for ages 13 and younger." },
    { id: "3", question: "Can I get a cut after hours?", answer: "Sometimes. Message Emiliano directly to ask about an after-hours appointment." },
  ],
};
