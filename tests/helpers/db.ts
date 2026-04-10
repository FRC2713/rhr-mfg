import { createClient } from "@supabase/supabase-js";
import type { Database } from "~/lib/supabase/database.types";
import { upsertUser, setSupabaseAuthId } from "~/lib/supabase/users";
import { bridgeOnshapeToSupabase } from "~/lib/supabase/auth-bridge";

export const adminClient = createClient<Database>(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

export interface TestUser {
  onshapeUserId: string;
  supabaseAuthId: string;
}

/**
 * Creates a fully-linked test user: a users row + a Supabase Auth account.
 * The prefix is used only to make IDs readable in logs.
 */
export async function createTestUser(prefix = "test"): Promise<TestUser> {
  const onshapeUserId = `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  await upsertUser(onshapeUserId, "Test", "User");
  const session = await bridgeOnshapeToSupabase(onshapeUserId);
  await setSupabaseAuthId(onshapeUserId, session.supabaseAuthId);
  return { onshapeUserId, supabaseAuthId: session.supabaseAuthId };
}

/**
 * Removes a test user's team assignment, deletes the users row, and deletes
 * the Supabase Auth account. Safe to call even if the user no longer exists.
 */
export async function deleteTestUser(user: TestUser): Promise<void> {
  await adminClient
    .from("users")
    .update({ team_id: null })
    .eq("onshape_user_id", user.onshapeUserId);
  await adminClient.from("users").delete().eq("onshape_user_id", user.onshapeUserId);
  await adminClient.auth.admin.deleteUser(user.supabaseAuthId);
}

/**
 * Removes all team members (sets team_id to null) then deletes the team row.
 * Must be called before deleteTestUser for users that belong to this team.
 */
export async function deleteTestTeam(teamId: string): Promise<void> {
  await adminClient.from("users").update({ team_id: null }).eq("team_id", teamId);
  await adminClient.from("teams").delete().eq("id", teamId);
}

/** Returns a random FRC team number in the 90000–99999 range unlikely to conflict. */
export function uniqueTeamNumber(): number {
  return Math.floor(Math.random() * 9999) + 90000;
}
