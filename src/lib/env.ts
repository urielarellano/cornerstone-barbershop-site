export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/** False until .env.local is filled in. The public page then shows sample content. */
export const isConnected = Boolean(supabaseUrl && supabaseKey);

export function photoUrl(path: string) {
  return `${supabaseUrl}/storage/v1/object/public/photos/${path}`;
}
