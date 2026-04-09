import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "~/lib/supabase/server-client";
import { createTeam, getTeam, getTeamMembers, TeamServiceError } from "~/lib/teams/team-service";
import { setHasTeam } from "~/lib/onshapeAuth";

export async function GET(_request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [team, members] = await Promise.all([
      getTeam(user.id),
      getTeamMembers(user.id),
    ]);

    return NextResponse.json({ team, members, currentUserId: user.id });
  } catch {
    return NextResponse.json({ error: "Failed to fetch team" }, { status: 500 });
  }
}

const createTeamSchema = z.object({
  name: z.string().min(1, "Team name is required").max(100),
  frcTeamNumber: z
    .number()
    .int()
    .min(1)
    .max(99999, "Invalid FRC team number"),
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
    const parsed = createTeamSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const team = await createTeam(
      parsed.data.name,
      parsed.data.frcTeamNumber,
      user.id
    );

    await setHasTeam();

    return NextResponse.json({ team }, { status: 201 });
  } catch (error) {
    if (error instanceof TeamServiceError) {
      const status =
        error.code === "DUPLICATE_TEAM_NUMBER" ? 409 : 400;
      return NextResponse.json({ error: error.message, code: error.code }, { status });
    }
    return NextResponse.json({ error: "Failed to create team" }, { status: 500 });
  }
}
