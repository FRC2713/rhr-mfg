import {
  createTeam,
  joinTeam,
  removeMember,
  regenerateInviteCode,
} from "~/lib/teams/team-service";
import {
  adminClient,
  createTestUser,
  deleteTestUser,
  deleteTestTeam,
  uniqueTeamNumber,
  type TestUser,
} from "../helpers/db";

/**
 * All team-service integration tests share a single pool of 5 pre-created users.
 * This keeps the total number of Supabase Auth calls (which are rate-limited) low.
 *
 * After each test, all users' team_id is reset to null and all created teams are
 * deleted so the next test starts from a clean slate.
 */
describe("Team Service", () => {
  // Users are created once and reused — named by role they commonly play
  let userA: TestUser; // owner / primary actor
  let userB: TestUser; // second actor / joiner
  let userC: TestUser; // third actor (for 3-person tests)
  let userD: TestUser; // fourth actor
  let userE: TestUser; // fifth actor

  const teamIds: string[] = [];

  beforeAll(async () => {
    [userA, userB, userC, userD, userE] = await Promise.all([
      createTestUser("a"),
      createTestUser("b"),
      createTestUser("c"),
      createTestUser("d"),
      createTestUser("e"),
    ]);
  }, 60000);

  afterEach(async () => {
    // Reset all users' team membership
    await adminClient
      .from("users")
      .update({ team_id: null })
      .in("supabase_auth_id", [
        userA.supabaseAuthId,
        userB.supabaseAuthId,
        userC.supabaseAuthId,
        userD.supabaseAuthId,
        userE.supabaseAuthId,
      ]);

    // Delete all teams created in this test
    for (const id of teamIds.splice(0)) {
      await adminClient.from("teams").delete().eq("id", id);
    }
  });

  afterAll(async () => {
    await Promise.all([
      deleteTestUser(userA),
      deleteTestUser(userB),
      deleteTestUser(userC),
      deleteTestUser(userD),
      deleteTestUser(userE),
    ]);
  });

  describe("createTeam", () => {
    it("succeeds with a valid name and unique FRC team number", async () => {
      const team = await createTeam("Hawk Shop A", uniqueTeamNumber(), userA.supabaseAuthId);
      teamIds.push(team.id);

      expect(team.name).toBe("Hawk Shop A");
      expect(team.frc_team_number).toBeGreaterThan(0);
    });

    it("fails when the FRC team number is already taken", async () => {
      const number = uniqueTeamNumber();
      const team = await createTeam("Dup Team A", number, userA.supabaseAuthId);
      teamIds.push(team.id);

      await expect(createTeam("Dup Team B", number, userB.supabaseAuthId)).rejects.toMatchObject({
        code: "DUPLICATE_TEAM_NUMBER",
      });
    });

    it("creates a team with a non-empty invite code", async () => {
      const team = await createTeam("Invite Code Team", uniqueTeamNumber(), userA.supabaseAuthId);
      teamIds.push(team.id);

      expect(team.invite_code).toBeTruthy();
      expect(team.invite_code.length).toBeGreaterThan(0);
    });

    it("records the creator as the team owner", async () => {
      const team = await createTeam("Owner Check Team", uniqueTeamNumber(), userA.supabaseAuthId);
      teamIds.push(team.id);

      expect(team.owner_id).toBe(userA.supabaseAuthId);
    });
  });

  describe("joinTeam", () => {
    it("succeeds with a valid invite code and sets team_id on the user", async () => {
      const team = await createTeam("Join Team", uniqueTeamNumber(), userA.supabaseAuthId);
      teamIds.push(team.id);

      const joined = await joinTeam(team.invite_code, userB.supabaseAuthId);
      expect(joined.id).toBe(team.id);
    });

    it("fails with an invalid invite code", async () => {
      await expect(joinTeam("BADINVITE", userA.supabaseAuthId)).rejects.toMatchObject({
        code: "INVALID_INVITE_CODE",
      });
    });

    it("fails if the user already belongs to a team", async () => {
      const team = await createTeam("Already In Team", uniqueTeamNumber(), userA.supabaseAuthId);
      teamIds.push(team.id);

      // userA already has a team_id after createTeam
      await expect(joinTeam(team.invite_code, userA.supabaseAuthId)).rejects.toMatchObject({
        code: "ALREADY_IN_TEAM",
      });
    });
  });

  describe("removeMember", () => {
    it("owner can remove a non-owner member", async () => {
      const team = await createTeam("Remove Team", uniqueTeamNumber(), userA.supabaseAuthId);
      teamIds.push(team.id);
      await joinTeam(team.invite_code, userB.supabaseAuthId);

      await expect(
        removeMember(team.id, userB.supabaseAuthId, userA.supabaseAuthId)
      ).resolves.toBeUndefined();
    });

    it("non-owner cannot remove any member", async () => {
      const team = await createTeam("Non-owner Remove Team", uniqueTeamNumber(), userA.supabaseAuthId);
      teamIds.push(team.id);
      await joinTeam(team.invite_code, userB.supabaseAuthId);
      await joinTeam(team.invite_code, userC.supabaseAuthId);

      await expect(
        removeMember(team.id, userC.supabaseAuthId, userB.supabaseAuthId)
      ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    });

    it("owner cannot remove themselves", async () => {
      const team = await createTeam("Self Remove Team", uniqueTeamNumber(), userA.supabaseAuthId);
      teamIds.push(team.id);

      await expect(
        removeMember(team.id, userA.supabaseAuthId, userA.supabaseAuthId)
      ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    });
  });

  describe("regenerateInviteCode", () => {
    it("owner can regenerate; new code differs from old code", async () => {
      const team = await createTeam("Regen Team", uniqueTeamNumber(), userA.supabaseAuthId);
      teamIds.push(team.id);

      const newCode = await regenerateInviteCode(team.id, userA.supabaseAuthId);
      expect(newCode).toBeTruthy();
      expect(newCode).not.toBe(team.invite_code);
    });

    it("non-owner cannot regenerate the invite code", async () => {
      const team = await createTeam("Non-owner Regen Team", uniqueTeamNumber(), userA.supabaseAuthId);
      teamIds.push(team.id);
      await joinTeam(team.invite_code, userB.supabaseAuthId);

      await expect(
        regenerateInviteCode(team.id, userB.supabaseAuthId)
      ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    });
  });
});
