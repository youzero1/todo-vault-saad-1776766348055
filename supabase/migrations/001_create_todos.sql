-- Create the todos table
CREATE TABLE IF NOT EXISTS todos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  completed BOOLEAN NOT NULL DEFAULT false,
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE todos ENABLE ROW LEVEL SECURITY;

-- Allow anonymous users to read todos
CREATE POLICY "todos_anon_select" ON todos
  FOR SELECT TO anon USING (true);

-- Allow anonymous users to insert todos
CREATE POLICY "todos_anon_insert" ON todos
  FOR INSERT TO anon WITH CHECK (true);

-- Allow anonymous users to update todos
CREATE POLICY "todos_anon_update" ON todos
  FOR UPDATE TO anon USING (true) WITH CHECK (true);

-- Allow anonymous users to delete todos
CREATE POLICY "todos_anon_delete" ON todos
  FOR DELETE TO anon USING (true);

-- Insert some pre-stored sample todos
INSERT INTO todos (title, description, completed, priority) VALUES
  ('Buy groceries', 'Milk, eggs, bread, and vegetables', false, 'high'),
  ('Read a book', 'Finish reading Atomic Habits', false, 'medium'),
  ('Go for a run', '30-minute morning jog in the park', true, 'medium'),
  ('Set up project', 'Initialize the Next.js todo app with Supabase', true, 'high'),
  ('Write documentation', 'Document the API endpoints and component structure', false, 'low'),
  ('Team meeting', 'Weekly sync with the development team', false, 'high');
