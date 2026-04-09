-- Multi-tenant support: teams table, team_id columns on all data tables, seed data
-- This migration adds team isolation to all data tables and seeds existing data to team 2713.

-- Teams
CREATE TABLE IF NOT EXISTS teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  frc_team_number INTEGER NOT NULL UNIQUE,
  invite_code TEXT NOT NULL,
  owner_id UUID, -- references auth.users(id), populated after Supabase Auth is wired up
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE OR REPLACE TRIGGER update_teams_updated_at
  BEFORE UPDATE ON teams
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Add team_id and supabase_auth_id to users
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS team_id UUID REFERENCES teams(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS supabase_auth_id UUID UNIQUE; -- populated after Auth Bridge is wired up

-- Add team_id to all data tables
ALTER TABLE kanban_cards         ADD COLUMN IF NOT EXISTS team_id UUID REFERENCES teams(id) ON DELETE CASCADE;
ALTER TABLE kanban_config        ADD COLUMN IF NOT EXISTS team_id UUID REFERENCES teams(id) ON DELETE CASCADE;
ALTER TABLE equipment            ADD COLUMN IF NOT EXISTS team_id UUID REFERENCES teams(id) ON DELETE CASCADE;
ALTER TABLE processes            ADD COLUMN IF NOT EXISTS team_id UUID REFERENCES teams(id) ON DELETE CASCADE;
ALTER TABLE equipment_processes  ADD COLUMN IF NOT EXISTS team_id UUID REFERENCES teams(id) ON DELETE CASCADE;
ALTER TABLE kanban_card_processes ADD COLUMN IF NOT EXISTS team_id UUID REFERENCES teams(id) ON DELETE CASCADE;
ALTER TABLE part_thumbnails      ADD COLUMN IF NOT EXISTS team_id UUID REFERENCES teams(id) ON DELETE CASCADE;

-- Seed team 2713 (RHR Robotics) and assign all existing rows to it
DO $$
DECLARE
  seed_team_id UUID;
BEGIN
  INSERT INTO teams (name, frc_team_number, invite_code)
  VALUES ('RHR Robotics', 2713, gen_random_uuid()::TEXT)
  ON CONFLICT (frc_team_number) DO NOTHING
  RETURNING id INTO seed_team_id;

  -- If the team already existed (idempotent re-run), fetch its id
  IF seed_team_id IS NULL THEN
    SELECT id INTO seed_team_id FROM teams WHERE frc_team_number = 2713;
  END IF;

  UPDATE users                 SET team_id = seed_team_id WHERE team_id IS NULL;
  UPDATE kanban_cards          SET team_id = seed_team_id WHERE team_id IS NULL;
  UPDATE kanban_config         SET team_id = seed_team_id WHERE team_id IS NULL;
  UPDATE equipment             SET team_id = seed_team_id WHERE team_id IS NULL;
  UPDATE processes             SET team_id = seed_team_id WHERE team_id IS NULL;
  UPDATE equipment_processes   SET team_id = seed_team_id WHERE team_id IS NULL;
  UPDATE kanban_card_processes SET team_id = seed_team_id WHERE team_id IS NULL;
  UPDATE part_thumbnails       SET team_id = seed_team_id WHERE team_id IS NULL;
END $$;
