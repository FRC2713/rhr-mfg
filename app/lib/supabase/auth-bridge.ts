/**
 * Supabase Auth Bridge
 *
 * Bridges Onshape OAuth with Supabase Auth. After a user completes Onshape
 * OAuth, this module creates or retrieves the corresponding Supabase Auth user
 * and issues a Supabase session.
 *
 * Uses the service role admin client exclusively — nothing outside this module
 * should touch supabase.auth.admin.
 */

import { createClient } from "@supabase/supabase-js";
import "server-only";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey || !supabaseAnonKey) {
  throw new Error(
    "Missing Supabase environment variables: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and NEXT_PUBLIC_SUPABASE_ANON_KEY are required"
  );
}

// Admin client — only used here for auth.admin operations
const adminClient = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// Anon client — used to exchange the magic link token for a real session
const anonClient = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

/**
 * Internal email format for Supabase Auth users keyed to an Onshape user ID.
 * These are never sent as real emails — they're just a stable unique identifier.
 */
function onshapeEmail(onshapeUserId: string): string {
  return `${onshapeUserId}@hawk-shop.internal`;
}

export interface SupabaseSession {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  supabaseAuthId: string;
}

/**
 * Creates or retrieves the Supabase Auth user for a given Onshape user ID,
 * then issues a Supabase session for that user.
 *
 * This is idempotent — calling it multiple times with the same Onshape user ID
 * returns a fresh session for the same Supabase Auth user each time.
 */
export async function bridgeOnshapeToSupabase(
  onshapeUserId: string
): Promise<SupabaseSession> {
  const email = onshapeEmail(onshapeUserId);

  // Upsert the Supabase Auth user
  const { error: createError } = await adminClient.auth.admin.createUser({
    email,
    email_confirm: true,
    user_metadata: { onshape_user_id: onshapeUserId },
  });

  // Ignore "already exists" errors — that's the happy path for returning users
  if (createError && !createError.message.includes("already been registered")) {
    throw new Error(`Failed to create Supabase Auth user: ${createError.message}`);
  }

  // Generate a magic link token to exchange for a session
  const { data: linkData, error: linkError } =
    await adminClient.auth.admin.generateLink({
      type: "magiclink",
      email,
    });

  if (linkError || !linkData?.properties?.hashed_token) {
    throw new Error(
      `Failed to generate Supabase auth link: ${linkError?.message ?? "no token returned"}`
    );
  }

  // Exchange the token for a real session
  const { data: sessionData, error: sessionError } =
    await anonClient.auth.verifyOtp({
      token_hash: linkData.properties.hashed_token,
      type: "magiclink",
    });

  if (sessionError || !sessionData?.session) {
    throw new Error(
      `Failed to create Supabase session: ${sessionError?.message ?? "no session returned"}`
    );
  }

  const { access_token, refresh_token, expires_at, user } = sessionData.session;

  return {
    accessToken: access_token,
    refreshToken: refresh_token,
    expiresAt: (expires_at ?? Math.floor(Date.now() / 1000) + 3600) * 1000,
    supabaseAuthId: user.id,
  };
}
