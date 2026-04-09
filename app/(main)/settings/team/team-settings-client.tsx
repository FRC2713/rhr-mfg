"use client";

import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import { Copy, RefreshCw, Trash2 } from "lucide-react";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "~/components/ui/alert-dialog";
import type { TeamRow } from "~/lib/supabase/database.types";

type Member = {
  onshape_user_id: string;
  name: string | null;
  supabase_auth_id: string | null;
};

type TeamData = {
  team: TeamRow | null;
  members: Member[];
  currentUserId: string;
};

export const TeamSettingsClient = () => {
  const [data, setData] = useState<TeamData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchTeam = useCallback(async () => {
    try {
      const res = await fetch("/api/teams");
      if (!res.ok) throw new Error("Failed to load team");
      const json = await res.json();
      setData(json);
    } catch {
      toast.error("Failed to load team settings");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTeam();
  }, [fetchTeam]);

  if (loading) {
    return (
      <div className="p-6 text-muted-foreground">Loading team settings…</div>
    );
  }

  if (!data?.team) {
    return <div className="p-6 text-muted-foreground">No team found.</div>;
  }

  const { team, members, currentUserId } = data;
  const isOwner = team.owner_id === currentUserId;

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold">{team.name}</h1>
        <p className="text-muted-foreground">FRC Team {team.frc_team_number}</p>
      </div>

      {isOwner && (
        <InviteCodeCard
          inviteCode={team.invite_code}
          onRegenerate={fetchTeam}
        />
      )}

      <MembersCard
        members={members}
        currentUserId={currentUserId}
        isOwner={isOwner}
        ownerId={team.owner_id}
        onMemberRemoved={fetchTeam}
      />
    </div>
  );
};

const InviteCodeCard = ({
  inviteCode,
  onRegenerate,
}: {
  inviteCode: string;
  onRegenerate: () => void;
}) => {
  const [regenerating, setRegenerating] = useState(false);

  const copyCode = () => {
    navigator.clipboard.writeText(inviteCode);
    toast.success("Invite code copied");
  };

  const handleRegenerate = async () => {
    setRegenerating(true);
    try {
      const res = await fetch("/api/teams/invite-code", { method: "POST" });
      if (!res.ok) throw new Error();
      toast.success("Invite code regenerated");
      onRegenerate();
    } catch {
      toast.error("Failed to regenerate invite code");
    } finally {
      setRegenerating(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Invite code</CardTitle>
        <CardDescription>
          Share this code with teammates so they can join your team.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2 rounded-md border bg-muted px-4 py-3">
          <span className="flex-1 font-mono text-lg tracking-widest">
            {inviteCode}
          </span>
          <Button variant="ghost" size="icon" onClick={copyCode}>
            <Copy className="size-4" />
          </Button>
        </div>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" size="sm" disabled={regenerating}>
              <RefreshCw className="mr-2 size-4" />
              {regenerating ? "Regenerating…" : "Regenerate code"}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Regenerate invite code?</AlertDialogTitle>
              <AlertDialogDescription>
                The old code will stop working immediately. Anyone who hasn't
                joined yet will need the new code.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleRegenerate}>
                Regenerate
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
};

const MembersCard = ({
  members,
  currentUserId,
  isOwner,
  ownerId,
  onMemberRemoved,
}: {
  members: Member[];
  currentUserId: string;
  isOwner: boolean;
  ownerId: string | null;
  onMemberRemoved: () => void;
}) => {
  const handleRemove = async (member: Member) => {
    if (!member.supabase_auth_id) return;
    try {
      const res = await fetch(`/api/teams/members/${member.supabase_auth_id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error);
      }
      toast.success(`${member.name ?? "Member"} removed`);
      onMemberRemoved();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to remove member"
      );
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Members</CardTitle>
        <CardDescription>{members.length} member{members.length !== 1 ? "s" : ""}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {members.map((member) => {
          const isCurrentUser = member.supabase_auth_id === currentUserId;
          const isMemberOwner = member.supabase_auth_id === ownerId;
          return (
            <div
              key={member.onshape_user_id}
              className="flex items-center justify-between rounded-md border px-4 py-2"
            >
              <div>
                <span className="font-medium">
                  {member.name ?? member.onshape_user_id}
                </span>
                {isMemberOwner && (
                  <span className="ml-2 text-xs text-muted-foreground">
                    Owner
                  </span>
                )}
                {isCurrentUser && (
                  <span className="ml-2 text-xs text-muted-foreground">
                    (you)
                  </span>
                )}
              </div>
              {isOwner && !isCurrentUser && !isMemberOwner && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                      <Trash2 className="size-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Remove {member.name ?? "this member"}?</AlertDialogTitle>
                      <AlertDialogDescription>
                        They will immediately lose access to the team's data.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => handleRemove(member)}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        Remove
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
};
