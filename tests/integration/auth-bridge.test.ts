import { bridgeOnshapeToSupabase } from "~/lib/supabase/auth-bridge";
import { adminClient, deleteTestUser, type TestUser } from "../helpers/db";

describe("Auth Bridge", () => {
  const created: TestUser[] = [];

  afterAll(async () => {
    for (const user of created) {
      await deleteTestUser(user);
    }
  });

  it("creates a Supabase Auth user and returns a valid session for a new Onshape user", async () => {
    const onshapeUserId = `test-bridge-new-${Date.now()}`;
    const session = await bridgeOnshapeToSupabase(onshapeUserId);
    created.push({ onshapeUserId, supabaseAuthId: session.supabaseAuthId });

    expect(session.accessToken).toBeTruthy();
    expect(session.refreshToken).toBeTruthy();
    expect(session.expiresAt).toBeGreaterThan(Date.now());
    expect(session.supabaseAuthId).toBeTruthy();
  });

  it("returns a session for the same Supabase user when called again (idempotent)", async () => {
    const onshapeUserId = `test-bridge-idem-${Date.now()}`;
    const session1 = await bridgeOnshapeToSupabase(onshapeUserId);
    const session2 = await bridgeOnshapeToSupabase(onshapeUserId);
    created.push({ onshapeUserId, supabaseAuthId: session1.supabaseAuthId });

    expect(session1.supabaseAuthId).toBe(session2.supabaseAuthId);
  });

  it("returns a session whose JWT sub claim matches the Supabase Auth user ID", async () => {
    const onshapeUserId = `test-bridge-jwt-${Date.now()}`;
    const session = await bridgeOnshapeToSupabase(onshapeUserId);
    created.push({ onshapeUserId, supabaseAuthId: session.supabaseAuthId });

    const [, payloadB64] = session.accessToken.split(".");
    const payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as {
      sub: string;
    };

    expect(payload.sub).toBe(session.supabaseAuthId);
  });
});
