import type { Metadata } from "next";
import { TeamSettingsClient } from "./team-settings-client";

export const metadata: Metadata = {
  title: "Team Settings - Hawk Shop",
};

export default function TeamSettingsPage() {
  return <TeamSettingsClient />;
}
