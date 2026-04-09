/**
 * Session-scoped Supabase server client
 *
 * Creates a per-request Supabase client using the user's session tokens from
 * cookies. RLS policies apply because we use the anon key + user JWT, not the
 * service role key.
 *
 * Use this for all data queries. The service role client in client.ts is
 * retained only for Auth Bridge admin operations.
 */

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "./database.types";
import "server-only";

const SUPABASE_ACCESS_TOKEN_COOKIE = "sb-access-token";
const SUPABASE_REFRESH_TOKEN_COOKIE = "sb-refresh-token";

export async function createSupabaseServerClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        },
      },
    }
  );
}

export { SUPABASE_ACCESS_TOKEN_COOKIE, SUPABASE_REFRESH_TOKEN_COOKIE };
