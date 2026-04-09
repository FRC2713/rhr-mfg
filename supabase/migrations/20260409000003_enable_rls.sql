-- Enable Row Level Security on all data tables.
-- All policies use get_my_team_id() to resolve the calling user's team
-- without leaking data across team boundaries.

-- Helper function: resolves auth.uid() → team_id via the users table.
-- SECURITY DEFINER so it bypasses RLS on the users table (avoids circular dependency).
CREATE OR REPLACE FUNCTION get_my_team_id()
RETURNS UUID
LANGUAGE SQL
SECURITY DEFINER
STABLE
AS $$
  SELECT team_id FROM public.users WHERE supabase_auth_id = auth.uid()
$$;

-- ============================================================
-- users
-- ============================================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users: team isolation"
ON users FOR ALL
USING (team_id = get_my_team_id());

-- ============================================================
-- teams
-- ============================================================
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;

-- Members can read their own team
CREATE POLICY "teams: members can read own team"
ON teams FOR SELECT
USING (id = get_my_team_id());

-- Only the owner can update the team (invite code regeneration, etc.)
CREATE POLICY "teams: owner can update"
ON teams FOR UPDATE
USING (id = get_my_team_id() AND owner_id = auth.uid());

-- ============================================================
-- kanban_cards
-- ============================================================
ALTER TABLE kanban_cards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "kanban_cards: team isolation"
ON kanban_cards FOR ALL
USING (team_id = get_my_team_id());

-- ============================================================
-- kanban_config
-- ============================================================
ALTER TABLE kanban_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "kanban_config: team isolation"
ON kanban_config FOR ALL
USING (team_id = get_my_team_id());

-- ============================================================
-- equipment
-- ============================================================
ALTER TABLE equipment ENABLE ROW LEVEL SECURITY;

CREATE POLICY "equipment: team isolation"
ON equipment FOR ALL
USING (team_id = get_my_team_id());

-- ============================================================
-- processes
-- ============================================================
ALTER TABLE processes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "processes: team isolation"
ON processes FOR ALL
USING (team_id = get_my_team_id());

-- ============================================================
-- equipment_processes
-- ============================================================
ALTER TABLE equipment_processes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "equipment_processes: team isolation"
ON equipment_processes FOR ALL
USING (team_id = get_my_team_id());

-- ============================================================
-- kanban_card_processes
-- ============================================================
ALTER TABLE kanban_card_processes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "kanban_card_processes: team isolation"
ON kanban_card_processes FOR ALL
USING (team_id = get_my_team_id());

-- ============================================================
-- part_thumbnails
-- ============================================================
ALTER TABLE part_thumbnails ENABLE ROW LEVEL SECURITY;

CREATE POLICY "part_thumbnails: team isolation"
ON part_thumbnails FOR ALL
USING (team_id = get_my_team_id());
