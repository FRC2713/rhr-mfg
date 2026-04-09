import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { OnboardingClient } from "./onboarding-client";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Welcome - Hawk Shop",
  description: "Create or join your team to get started",
};

export default async function OnboardingPage() {
  const cookieStore = await cookies();
  const hasTeam = cookieStore.get("has_team")?.value === "1";

  if (hasTeam) {
    redirect("/");
  }

  return <OnboardingClient />;
}
