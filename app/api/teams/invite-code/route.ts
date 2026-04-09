import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "~/lib/supabase/server-client";
import { getTeam, regenerateInviteCode, TeamServiceError } from "~/lib/teams/team-service";

export async function POST(_request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const team = await getTeam(user.id);
    if (!team) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }

    const newCode = await regenerateInviteCode(team.id, user.id);
    return NextResponse.json({ inviteCode: newCode });
  } catch (error) {
    if (error instanceof TeamServiceError) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }
    return NextResponse.json({ error: "Failed to regenerate invite code" }, { status: 500 });
  }
}
