import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "~/lib/supabase/server-client";
import { joinTeam, TeamServiceError } from "~/lib/teams/team-service";
import { setHasTeam } from "~/lib/onshapeAuth";

const joinTeamSchema = z.object({
  inviteCode: z.string().min(1, "Invite code is required"),
});

export async function POST(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = joinTeamSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const team = await joinTeam(parsed.data.inviteCode, user.id);

    await setHasTeam();

    return NextResponse.json({ team }, { status: 200 });
  } catch (error) {
    if (error instanceof TeamServiceError) {
      const status = error.code === "INVALID_INVITE_CODE" ? 404 : 400;
      return NextResponse.json({ error: error.message, code: error.code }, { status });
    }
    return NextResponse.json({ error: "Failed to join team" }, { status: 500 });
  }
}
