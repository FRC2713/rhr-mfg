"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";

type Tab = "create" | "join";

export const OnboardingClient = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>("create");

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight">Welcome to Hawk Shop</h1>
          <p className="mt-2 text-muted-foreground">
            Set up your team to get started
          </p>
        </div>

        <div className="flex rounded-lg border p-1">
          <button
            onClick={() => setActiveTab("create")}
            className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
              activeTab === "create"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Create a team
          </button>
          <button
            onClick={() => setActiveTab("join")}
            className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
              activeTab === "join"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Join with invite code
          </button>
        </div>

        {activeTab === "create" ? (
          <CreateTeamForm onSuccess={() => router.push("/")} />
        ) : (
          <JoinTeamForm onSuccess={() => router.push("/")} />
        )}
      </div>
    </div>
  );
};

const CreateTeamForm = ({ onSuccess }: { onSuccess: () => void }) => {
  const [name, setName] = useState("");
  const [frcTeamNumber, setFrcTeamNumber] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const number = parseInt(frcTeamNumber, 10);
    if (isNaN(number) || number < 1) {
      toast.error("Enter a valid FRC team number");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/teams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, frcTeamNumber: number }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error ?? "Failed to create team");
        return;
      }

      toast.success("Team created!");
      onSuccess();
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create a new team</CardTitle>
        <CardDescription>
          You'll become the team owner and receive an invite code to share with your members.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="team-name">Team name</Label>
            <Input
              id="team-name"
              placeholder="e.g. RHR Robotics"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="team-number">FRC team number</Label>
            <Input
              id="team-number"
              type="number"
              placeholder="e.g. 2713"
              value={frcTeamNumber}
              onChange={(e) => setFrcTeamNumber(e.target.value)}
              min={1}
              max={99999}
              required
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Creating..." : "Create team"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

const JoinTeamForm = ({ onSuccess }: { onSuccess: () => void }) => {
  const [inviteCode, setInviteCode] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/teams/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inviteCode: inviteCode.trim().toUpperCase() }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error ?? "Invalid invite code");
        return;
      }

      toast.success("Joined team!");
      onSuccess();
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Join an existing team</CardTitle>
        <CardDescription>
          Enter the invite code your team owner shared with you.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="invite-code">Invite code</Label>
            <Input
              id="invite-code"
              placeholder="e.g. A1B2C3D4E5"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
              className="uppercase tracking-widest"
              required
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Joining..." : "Join team"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
