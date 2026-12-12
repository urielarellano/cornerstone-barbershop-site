import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { supabaseKey, supabaseUrl } from "@/lib/env";

/** Acts as the signed-in person, so database permissions apply to them. */
export async function sessionClient() {
  const store = await cookies();
  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll(list) {
        try {
          for (const c of list) store.set(c.name, c.value, c.options);
        } catch {
          // Server Components can't write cookies. proxy.ts refreshes them instead.
        }
      },
    },
  });
}

/** Acts as an anonymous visitor. Used for the public page. */
export const publicClient = () =>
  createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });

/** Bypasses every permission. Check who is calling before using this. */
export function secretClient() {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) throw new Error("SUPABASE_SECRET_KEY is not set.");
  return createClient(supabaseUrl, key, { auth: { persistSession: false } });
}
