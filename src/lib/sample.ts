import type { SiteData } from "./data";

/** Shown only until Supabase is connected. Mirrors the starter rows in supabase/01-schema.sql and 05-jon.sql. */
export const sample: SiteData = {
  barbers: [
    {
      id: "1",
      name: "Emiliano Arteaga",
      title: "Owner and barber",
      bio: "Placeholder bio. Two or three sentences in Emiliano's own words: how he started cutting, what he likes doing most, and what a first visit is like.",
      photo_path: null,
      booking_url: "https://booksy.com/en-us/1728394_emiliano-arteaga_barber-shop_120944_mendota",
      instagram_url: null,
      rating: 5,
      review_count: 64,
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
      name: "Jon Angulo",
      title: "Barber",
      bio: "Jon cuts hair and beards by appointment. He doesn't take walk-ins, so book ahead on Booksy.",
      photo_path: null,
      booking_url: "https://booksy.com/en-us/433571_jon-angulo_barber-shop_120944_mendota",
      instagram_url: null,
      rating: 5,
      review_count: 157,
      is_visible: true,
      sort_order: 2,
      hours: {
        1: [["08:00", "16:00"]],
        4: [["08:00", "18:00"]],
        5: [["08:00", "18:00"]],
      },
    },
  ],
  services: [
    { id: "1", name: "Men's haircut", description: "", price_cents: 2500, price_is_from: false, duration_min: 50, barber_id: "1" },
    { id: "2", name: "Haircut and beard", description: "", price_cents: 3000, price_is_from: false, duration_min: 65, barber_id: "1" },
    { id: "3", name: "Kids haircut", description: "13 and younger", price_cents: 2000, price_is_from: false, duration_min: 50, barber_id: "1" },
    { id: "4", name: "Beard or lining", description: "", price_cents: 1500, price_is_from: false, duration_min: 30, barber_id: "1" },
    { id: "5", name: "After-hours haircut", description: "Message Emiliano directly [here] to set it up", price_cents: 3500, price_is_from: true, duration_min: 30, barber_id: "1" },
    { id: "6", name: "Haircut", description: "", price_cents: 4000, price_is_from: true, duration_min: 45, barber_id: "2" },
    { id: "7", name: "Haircut and beard", description: "", price_cents: 6000, price_is_from: true, duration_min: 60, barber_id: "2" },
  ],
  photos: [],
  testimonials: [
    { id: "1", barber_id: "1", author: "Oziel", quote: "Great cut, really happy with how it turned out!", is_featured: true },
    { id: "2", barber_id: "1", author: "Curtis", quote: "extremely professional and detailed highly recommended.", is_featured: false },
    { id: "3", barber_id: "1", author: "Manny", quote: "100% recommend", is_featured: false },
    { id: "4", barber_id: "2", author: "Mike", quote: "Great cut! Professional service! Fair price!", is_featured: false },
    { id: "5", barber_id: "2", author: "Jose", quote: "Jon doesn't miss with the cuts!", is_featured: false },
  ],
  faqs: [
    { id: "1", question: "How do I book?", answer: "Press any Book button and pick your barber. Then choose a service and a time on their Booksy page." },
    { id: "2", question: "Do you cut kids' hair?", answer: "Yes. Emiliano has a kids haircut for ages 13 and younger." },
    { id: "3", question: "Can I get a cut after hours?", answer: "Sometimes. Message Emiliano directly [here] to ask about an after-hours appointment." },
  ],
};
