-- Multi-tenant support: teams table, team_id columns on all data tables, seed data
-- This migration adds team isolation to all data tables and seeds existing data to team 2713.

-- 1. Create teams table
CREATE TABLE IF NOT EXISTS teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  frc_team_number INTEGER NOT NULL UNIQUE,
  invite_code TEXT NOT NULL,
  owner_id UUID, -- references auth.users(id), set after Supabase Auth is wired up
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TRIGGER update_teams_updated_at
  BEFORE UPDATE ON teams
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 2. Add team_id to users
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS team_id UUID REFERENCES teams(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS supabase_auth_id UUID UNIQUE; -- linked after Auth Bridge is wired

-- 3. Add team_id to kanban_cards
ALTER TABLE kanban_cards
  ADD COLUMN IF NOT EXISTS team_id UUID REFERENCES teams(id) ON DELETE CASCADE;

-- 4. Add team_id to kanban_config
ALTER TABLE kanban_config
  ADD COLUMN IF NOT EXISTS team_id UUID REFERENCES teams(id) ON DELETE CASCADE;

-- 5. Add team_id to equipment
ALTER TABLE equipment
  ADD COLUMN IF NOT EXISTS team_id UUID REFERENCES teams(id) ON DELETE CASCADE;

-- 6. Add team_id to processes
ALTER TABLE processes
  ADD COLUMN IF NOT EXISTS team_id UUID REFERENCES teams(id) ON DELETE CASCADE;

-- 7. Add team_id to equipment_processes (denormalized for RLS simplicity)
ALTER TABLE equipment_processes
  ADD COLUMN IF NOT EXISTS team_id UUID REFERENCES teams(id) ON DELETE CASCADE;

-- 8. Add team_id to kanban_card_processes (denormalized for RLS simplicity)
ALTER TABLE kanban_card_processes
  ADD COLUMN IF NOT EXISTS team_id UUID REFERENCES teams(id) ON DELETE CASCADE;

-- 9. Add team_id to part_thumbnails
ALTER TABLE part_thumbnails
  ADD COLUMN IF NOT EXISTS team_id UUID REFERENCES teams(id) ON DELETE CASCADE;

-- 10. Seed team 2713 (RHR Robotics) and assign all existing data to it
DO $$
DECLARE
  seed_team_id UUID;
BEGIN
  -- Insert seed team with a placeholder invite code (regenerate after deploy)
  INSERT INTO teams (name, frc_team_number, invite_code)
  VALUES ('RHR Robotics', 2713, gen_random_uuid()::TEXT)
  ON CONFLICT (frc_team_number) DO NOTHING
  RETURNING id INTO seed_team_id;

  -- If team already existed (re-run), fetch its id
  IF seed_team_id IS NULL THEN
    SELECT id INTO seed_team_id FROM teams WHERE frc_team_number = 2713;
  END IF;

  -- Assign all existing rows to team 2713
  UPDATE users           SET team_id = seed_team_id WHERE team_id IS NULL;
  UPDATE kanban_cards    SET team_id = seed_team_id WHERE team_id IS NULL;
  UPDATE kanban_config   SET team_id = seed_team_id WHERE team_id IS NULL;
  UPDATE equipment       SET team_id = seed_team_id WHERE team_id IS NULL;
  UPDATE processes       SET team_id = seed_team_id WHERE team_id IS NULL;
  UPDATE equipment_processes    SET team_id = seed_team_id WHERE team_id IS NULL;
  UPDATE kanban_card_processes  SET team_id = seed_team_id WHERE team_id IS NULL;
  UPDATE part_thumbnails SET team_id = seed_team_id WHERE team_id IS NULL;
END $$;
