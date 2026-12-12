export type Hours = Record<string, [string, string][]>;

export type Barber = {
  id: string;
  name: string;
  title: string;
  bio: string;
  photo_path: string | null;
  booking_url: string | null;
  instagram_url: string | null;
  /** From the barber's Booksy page. Empty until the first sync. */
  rating?: number | null;
  review_count?: number | null;
  synced_at?: string | null;
  is_visible: boolean;
  sort_order: number;
};

export type Service = {
  id: string;
  name: string;
  description: string;
  price_cents: number;
  price_is_from: boolean;
  duration_min: number | null;
  /** Not set means the price applies to every barber. */
  barber_id?: string | null;
};

export type Photo = {
  id: string;
  image_path: string;
  caption: string;
  style: string;
  barber_id: string | null;
};

export type Testimonial = {
  id: string;
  barber_id?: string | null;
  author: string;
  quote: string;
  is_featured: boolean;
};

export type Faq = { id: string; question: string; answer: string };

export type Staff = {
  user_id: string;
  email: string;
  role: "owner" | "barber";
  barber_id: string | null;
};
