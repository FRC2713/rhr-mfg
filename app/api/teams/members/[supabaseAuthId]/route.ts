import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "~/lib/supabase/server-client";
import { getTeam, removeMember, TeamServiceError } from "~/lib/teams/team-service";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ supabaseAuthId: string }> }
) {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { supabaseAuthId: targetId } = await params;
    const team = await getTeam(user.id);

    if (!team) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }

    await removeMember(team.id, targetId, user.id);
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof TeamServiceError) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }
    return NextResponse.json({ error: "Failed to remove member" }, { status: 500 });
  }
}
