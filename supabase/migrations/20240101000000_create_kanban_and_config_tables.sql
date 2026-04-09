-- Create the updated_at trigger function (used by all tables with timestamps)
-- Defined here so it's available to all subsequent migrations
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create kanban_cards table
-- NOTE: columns added later by migrations 009-012 are not included here
CREATE TABLE IF NOT EXISTS kanban_cards (
  id TEXT PRIMARY KEY,
  column_id TEXT NOT NULL,
  title TEXT NOT NULL,
  image_url TEXT,
  assignee TEXT,
  date_created TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  date_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  machine TEXT,
  due_date TEXT,
  content TEXT,
  created_by TEXT
);

CREATE TRIGGER update_kanban_cards_updated_at
  BEFORE UPDATE ON kanban_cards
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Create kanban_config table (stores column definitions as JSONB)
CREATE TABLE IF NOT EXISTS kanban_config (
  id TEXT PRIMARY KEY,
  columns JSONB NOT NULL DEFAULT '[]'
);

-- Create part_thumbnails table (cache for Onshape part images)
CREATE TABLE IF NOT EXISTS part_thumbnails (
  document_id TEXT NOT NULL,
  instance_type TEXT NOT NULL,
  instance_id TEXT NOT NULL,
  element_id TEXT NOT NULL,
  part_id TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  source_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  PRIMARY KEY (document_id, instance_type, instance_id, element_id, part_id)
);
