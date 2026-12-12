import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isConnected, supabaseKey, supabaseUrl } from "@/lib/env";

// Keeps the admin session fresh. Real permission checks are in lib/auth.ts and
// in the database; this only refreshes cookies.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  if (!isConnected) return response;

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(list, headers) {
        for (const c of list) request.cookies.set(c.name, c.value);
        response = NextResponse.next({ request });
        for (const c of list) response.cookies.set(c.name, c.value, c.options);
        for (const [k, v] of Object.entries(headers)) response.headers.set(k, v);
      },
    },
  });
  await supabase.auth.getClaims();
  return response;
}

export const config = { matcher: ["/admin/:path*", "/login"] };
