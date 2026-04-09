/**
 * Team Service
 *
 * Pure business logic for team management. No HTTP or UI concerns.
 * Uses the service role client for bootstrap operations (create/join) since
 * these run before the user has a team and RLS would block them otherwise.
 */

import { supabase } from "~/lib/supabase/client";
import type { TeamRow } from "~/lib/supabase/database.types";
import "server-only";

function generateInviteCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(5));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
}

export class TeamServiceError extends Error {
  constructor(
    message: string,
    public readonly code: "DUPLICATE_TEAM_NUMBER" | "INVALID_INVITE_CODE" | "ALREADY_IN_TEAM" | "UNAUTHORIZED"
  ) {
    super(message);
    this.name = "TeamServiceError";
  }
}

/**
 * Creates a new team and sets the creator as the owner.
 * The owner's team_id is updated as part of creation.
 */
export async function createTeam(
  name: string,
  frcTeamNumber: number,
  ownerSupabaseAuthId: string
): Promise<TeamRow> {
  // Resolve the Supabase Auth ID to the users row
  const { data: ownerUser, error: userError } = await supabase
    .from("users")
    .select("onshape_user_id, team_id")
    .eq("supabase_auth_id", ownerSupabaseAuthId)
    .single();

  if (userError || !ownerUser) {
    throw new Error("User not found");
  }

  if (ownerUser.team_id) {
    throw new TeamServiceError("User is already a member of a team", "ALREADY_IN_TEAM");
  }

  // Check for duplicate FRC team number
  const { data: existing } = await supabase
    .from("teams")
    .select("id")
    .eq("frc_team_number", frcTeamNumber)
    .maybeSingle();

  if (existing) {
    throw new TeamServiceError(
      `Team number ${frcTeamNumber} is already registered. Ask them for their invite code.`,
      "DUPLICATE_TEAM_NUMBER"
    );
  }

  // Create the team
  const { data: team, error: teamError } = await supabase
    .from("teams")
    .insert({
      name: name.trim(),
      frc_team_number: frcTeamNumber,
      invite_code: generateInviteCode(),
      owner_id: ownerSupabaseAuthId,
    })
    .select()
    .single();

  if (teamError || !team) {
    throw new Error(`Failed to create team: ${teamError?.message}`);
  }

  // Set the owner's team_id
  const { error: updateError } = await supabase
    .from("users")
    .update({ team_id: team.id })
    .eq("supabase_auth_id", ownerSupabaseAuthId);

  if (updateError) {
    throw new Error(`Failed to assign team to user: ${updateError.message}`);
  }

  return team;
}

/**
 * Joins a team using an invite code.
 * Sets the user's team_id to the matching team.
 */
export async function joinTeam(
  inviteCode: string,
  supabaseAuthId: string
): Promise<TeamRow> {
  // Resolve user
  const { data: user, error: userError } = await supabase
    .from("users")
    .select("onshape_user_id, team_id")
    .eq("supabase_auth_id", supabaseAuthId)
    .single();

  if (userError || !user) {
    throw new Error("User not found");
  }

  if (user.team_id) {
    throw new TeamServiceError("User is already a member of a team", "ALREADY_IN_TEAM");
  }

  // Look up the team by invite code
  const { data: team, error: teamError } = await supabase
    .from("teams")
    .select("*")
    .eq("invite_code", inviteCode)
    .maybeSingle();

  if (teamError || !team) {
    throw new TeamServiceError(
      "Invalid invite code. Check with your team owner and try again.",
      "INVALID_INVITE_CODE"
    );
  }

  // Assign the user to the team
  const { error: updateError } = await supabase
    .from("users")
    .update({ team_id: team.id })
    .eq("supabase_auth_id", supabaseAuthId);

  if (updateError) {
    throw new Error(`Failed to join team: ${updateError.message}`);
  }

  return team;
}

/**
 * Looks up whether the given Supabase Auth user already has a team.
 * Used at login time to decide whether to set the has_team cookie.
 */
export async function getUserTeamId(
  supabaseAuthId: string
): Promise<string | null> {
  const { data } = await supabase
    .from("users")
    .select("team_id")
    .eq("supabase_auth_id", supabaseAuthId)
    .maybeSingle();

  return data?.team_id ?? null;
}
