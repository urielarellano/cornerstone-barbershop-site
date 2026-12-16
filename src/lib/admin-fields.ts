import type { Staff } from "./types";

/**
 * Everything the admin can edit. Forms, validation and the site's fallback
 * text all come from this file.
 */

export type Field = {
  name: string;
  label: string;
  type:
    | "text"
    | "textarea"
    | "url"
    | "checkbox"
    | "price"
    | "minutes"
    | "barber"
    | "photo";
  required?: boolean;
  help?: string;
  /** Wording for the empty choice in a barber list. */
  emptyLabel?: string;
  suggestions?: string[];
};

const visible: Field = { name: "is_visible", label: "Show on the site", type: "checkbox" };

export const COLLECTIONS = {
  photos: {
    title: "Photos",
    intro: "Drag to set the order. The first few are what people see first.",
    noun: "photo",
    barberCanEdit: true,
    fields: [
      { name: "image_path", label: "Photo", type: "photo", required: true },
      { name: "barber_id", label: "Who did the cut", type: "barber" },
      {
        name: "style",
        label: "Style",
        type: "text",
        help: "Visitors can filter by this. Reuse the same words.",
        suggestions: ["Fade", "Taper", "Beard", "Kids", "Long hair", "Design"],
      },
      { name: "caption", label: "Caption", type: "text", help: "Optional. Shown on the photo, so keep it short. For example: Mid fade, textured top." },
      visible,
    ],
  },
  testimonials: {
    title: "Reviews",
    intro: "Copy reviews over from Booksy. Featured ones show large, at the top.",
    noun: "review",
    fields: [
      { name: "quote", label: "What they said", type: "textarea", required: true },
      { name: "author", label: "First name", type: "text", required: true },
      { name: "barber_id", label: "About", type: "barber" },
      { name: "is_featured", label: "Feature this one", type: "checkbox" },
      visible,
    ],
  },
  services: {
    title: "Services and prices",
    intro: "Changing a price here doesn't change it on Booksy. Update both.",
    noun: "service",
    barberCanEdit: true,
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "barber_id", label: "Whose price is this", type: "barber", emptyLabel: "Every barber" },
      { name: "price_cents", label: "Price in dollars", type: "price", required: true },
      { name: "price_is_from", label: "Starting price (shows a +)", type: "checkbox" },
      { name: "duration_min", label: "Minutes", type: "minutes" },
      { name: "description", label: "Short note", type: "text", help: "Put a word in [brackets] to link it to the barber's Instagram, or the shop's if they have none." },
      visible,
    ],
  },
  barbers: {
    title: "Barber profiles",
    intro: "Photos, bios and links. Hours and logins are in the tabs above.",
    noun: "barber",
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "title", label: "Title", type: "text" },
      { name: "photo_path", label: "Photo", type: "photo" },
      { name: "bio", label: "Bio", type: "textarea" },
      { name: "booking_url", label: "Booking link", type: "url", help: "Their Booksy page. Their star rating comes from it too." },
      { name: "instagram_url", label: "Instagram link", type: "url" },
      visible,
    ],
  },
  faqs: {
    title: "FAQ",
    intro: "Short answers to what people ask most.",
    noun: "question",
    fields: [
      { name: "question", label: "Question", type: "text", required: true },
      { name: "answer", label: "Answer", type: "textarea", required: true, help: "Put a word in [brackets] to link it to the shop's Instagram." },
      visible,
    ],
  },
} satisfies Record<
  string,
  { title: string; intro: string; noun: string; barberCanEdit?: boolean; fields: Field[] }
>;

export type CollectionName = keyof typeof COLLECTIONS;

export function canEdit(name: CollectionName, role: Staff["role"]) {
  return role === "owner" || "barberCanEdit" in COLLECTIONS[name];
}

/** A barber's items are always their own, so they aren't asked whose it is. */
export function fieldsFor(name: CollectionName, role: Staff["role"]): Field[] {
  const fields: Field[] = COLLECTIONS[name].fields;
  return role === "owner" ? fields : fields.filter((f) => f.type !== "barber");
}

export const CONTENT_FIELDS = [
  { name: "shopName", label: "Shop name", type: "text", required: true, group: "Top of the page", fallback: "The Cornerstone Barbershop" },
  { name: "heroText", label: "Introduction", type: "textarea", group: "Top of the page", fallback: "Fades, beards and kids' cuts in Mendota, Illinois. Book a time, take a seat, leave sharp." },
  { name: "heroPhoto", label: "Main photo", type: "photo", help: "Replaces the corner illustration. A tall photo works best.", group: "Top of the page", fallback: "" },
  { name: "bookingUrl", label: "Booksy link", type: "url", required: true, help: "Used by the Book buttons when there aren't separate links for each barber.", group: "Booking and contact", fallback: "https://booksy.com/en-us/1728394_emiliano-arteaga_barber-shop_120944_mendota" },
  { name: "phone", label: "Phone", type: "text", group: "Booking and contact", fallback: "" },
  { name: "instagramUrl", label: "Shop Instagram link", type: "url", group: "Booking and contact", fallback: "https://www.instagram.com/thecornerstonebarbershop/" },
  { name: "facebookUrl", label: "Facebook page link", type: "url", group: "Booking and contact", fallback: "https://www.facebook.com/profile.php?id=61587214401703" },
  { name: "address", label: "Street address", type: "text", help: "Anyone can see this. Adding it turns on the map. Leave it empty until the shop opens.", group: "Location", fallback: "" },
  { name: "city", label: "Town", type: "text", required: true, group: "Location", fallback: "Mendota, IL" },
  { name: "locationNote", label: "Location note", type: "textarea", help: "Parking, which door, or news about the new shop.", group: "Location", fallback: "Our new shop is on the way. The address will be posted here when the doors open." },
  { name: "cutsTitle", label: "Photos heading", type: "text", group: "Section headings", fallback: "The cuts" },
  { name: "barbersTitle", label: "Barbers heading", type: "text", group: "Section headings", fallback: "Who's behind the chair" },
  { name: "servicesTitle", label: "Services heading", type: "text", group: "Section headings", fallback: "Services and prices" },
  { name: "reviewsTitle", label: "Reviews heading", type: "text", group: "Section headings", fallback: "Word around the chair" },
  { name: "visitTitle", label: "Visit heading", type: "text", group: "Section headings", fallback: "Find the corner" },
] as const satisfies readonly (Field & { group: string; fallback: string })[];

export type Content = Record<(typeof CONTENT_FIELDS)[number]["name"], string>;

export function withFallbacks(raw: unknown): Content {
  const saved = (raw ?? {}) as Record<string, unknown>;
  return Object.fromEntries(
    CONTENT_FIELDS.map((f) => {
      const v = saved[f.name];
      return [f.name, typeof v === "string" ? v : f.fallback];
    }),
  ) as Content;
}

/** Checks one submitted value. Returns the value to store, or throws a readable message. */
export function parseField(field: Field, form: FormData) {
  if (field.type === "checkbox") return form.get(field.name) === "on";

  const text = String(form.get(field.name) ?? "").trim();
  if (!text) {
    if (field.required) throw new Error(`${field.label} is required.`);
    return field.type === "text" || field.type === "textarea" ? "" : null;
  }
  if (text.length > 3000) throw new Error(`${field.label} is too long.`);

  switch (field.type) {
    case "url":
      if (!/^https?:\/\//i.test(text) || !URL.canParse(text)) {
        throw new Error(`${field.label} should be a full link starting with https://`);
      }
      return text;
    case "price": {
      const dollars = Number(text.replace(/^\$/, ""));
      if (!(dollars >= 0 && dollars < 10_000)) throw new Error("Price should be a number, like 25.");
      return Math.round(dollars * 100);
    }
    case "minutes": {
      const n = Number(text);
      if (!Number.isInteger(n) || n < 1 || n > 600) throw new Error("Minutes should be a whole number, like 45.");
      return n;
    }
    case "photo":
      if (!/^[\w-]+\.(jpg|png|webp)$/.test(text)) throw new Error("That photo didn't upload correctly. Try again.");
      return text;
    default:
      return text;
  }
}
