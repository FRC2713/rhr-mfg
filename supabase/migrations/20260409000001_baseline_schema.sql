-- Baseline schema: full current state of the database as of 2026-04-09
-- This consolidates all historical migrations into a single clean starting point.

-- Shared trigger function for updated_at columns
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Users (Onshape user profiles)
CREATE TABLE IF NOT EXISTS users (
  onshape_user_id TEXT PRIMARY KEY,
  name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE OR REPLACE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Equipment (shop tools and machinery)
CREATE TABLE IF NOT EXISTS equipment (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  location TEXT,
  status TEXT,
  documentation_url TEXT,
  image_urls JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE OR REPLACE TRIGGER update_equipment_updated_at
  BEFORE UPDATE ON equipment
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Processes (manufacturing operations)
CREATE TABLE IF NOT EXISTS processes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE OR REPLACE TRIGGER update_processes_updated_at
  BEFORE UPDATE ON processes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Equipment <-> Process junction
CREATE TABLE IF NOT EXISTS equipment_processes (
  equipment_id TEXT NOT NULL REFERENCES equipment(id) ON DELETE CASCADE,
  process_id TEXT NOT NULL REFERENCES processes(id) ON DELETE CASCADE,
  PRIMARY KEY (equipment_id, process_id)
);

CREATE INDEX IF NOT EXISTS idx_equipment_processes_equipment_id ON equipment_processes(equipment_id);
CREATE INDEX IF NOT EXISTS idx_equipment_processes_process_id ON equipment_processes(process_id);

-- Kanban cards (manufacturing tasks)
CREATE TABLE IF NOT EXISTS kanban_cards (
  id TEXT PRIMARY KEY,
  column_id TEXT NOT NULL,
  title TEXT NOT NULL,
  content TEXT,
  image_url TEXT,
  assignee TEXT,
  created_by TEXT,
  due_date TEXT,
  machine TEXT,
  quantity_per_robot INTEGER,
  quantity_to_make INTEGER,
  onshape_document_id TEXT,
  onshape_instance_type TEXT,
  onshape_instance_id TEXT,
  onshape_element_id TEXT,
  onshape_part_id TEXT,
  onshape_version_id TEXT,
  date_created TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  date_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Kanban card <-> Process junction
CREATE TABLE IF NOT EXISTS kanban_card_processes (
  card_id TEXT NOT NULL REFERENCES kanban_cards(id) ON DELETE CASCADE,
  process_id TEXT NOT NULL REFERENCES processes(id) ON DELETE CASCADE,
  PRIMARY KEY (card_id, process_id)
);

CREATE INDEX IF NOT EXISTS idx_kanban_card_processes_card_id ON kanban_card_processes(card_id);
CREATE INDEX IF NOT EXISTS idx_kanban_card_processes_process_id ON kanban_card_processes(process_id);

-- Kanban column configuration (stored as JSONB array)
CREATE TABLE IF NOT EXISTS kanban_config (
  id TEXT PRIMARY KEY,
  columns JSONB NOT NULL DEFAULT '[]'
);

-- Part thumbnails (cached Onshape part images)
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

-- Seed default processes
INSERT INTO processes (id, name, description) VALUES
  ('process-cnc-milling',       'CNC Milling',          'Computer numerical control milling operations'),
  ('process-3d-printing',       '3D Printing',           'Additive manufacturing using 3D printers'),
  ('process-hand-tooling',      'Hand Tooling',          'Manual operations using hand tools'),
  ('process-measuring',         'Measuring',             'Measurement and inspection operations'),
  ('process-power-tooling',     'Power Tooling',         'Operations using power tools'),
  ('process-safety-equipment',  'Safety Equipment',      'Safety-related processes and equipment'),
  ('process-fastening',         'Fastening',             'Assembly and fastening operations'),
  ('process-material-processing','Material Processing',  'Material preparation and processing'),
  ('process-other',             'Other',                 'Other manufacturing processes')
ON CONFLICT (id) DO NOTHING;
