-- Bean Wars Leaderboard Table
-- Run this SQL in your Supabase SQL Editor
-- https://srpklfkzbxmsrzxfxgnj.supabase.co

-- Create leaderboard table
CREATE TABLE IF NOT EXISTS leaderboard (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  player_name TEXT NOT NULL,
  player_email TEXT,
  character_id TEXT NOT NULL,
  character_name TEXT NOT NULL,
  side TEXT NOT NULL CHECK (side IN ('cloak', 'migo')),
  score INTEGER NOT NULL CHECK (score >= 0),
  level_reached INTEGER NOT NULL CHECK (level_reached >= 1 AND level_reached <= 5),
  run_time INTEGER NOT NULL CHECK (run_time >= 0),
  specials_used INTEGER NOT NULL CHECK (specials_used >= 0),
  hearts_remaining INTEGER NOT NULL CHECK (hearts_remaining >= 0),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_leaderboard_score ON leaderboard(score DESC);
CREATE INDEX IF NOT EXISTS idx_leaderboard_side ON leaderboard(side);
CREATE INDEX IF NOT EXISTS idx_leaderboard_created_at ON leaderboard(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leaderboard_side_score ON leaderboard(side, score DESC);

-- Enable Row Level Security
ALTER TABLE leaderboard ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Leaderboard is publicly readable" ON leaderboard;
DROP POLICY IF EXISTS "Anyone can insert scores" ON leaderboard;

-- Policy: Anyone can read leaderboard (public access)
CREATE POLICY "Leaderboard is publicly readable"
  ON leaderboard
  FOR SELECT
  USING (true);

-- Policy: Anyone can insert scores (no auth required)
CREATE POLICY "Anyone can insert scores"
  ON leaderboard
  FOR INSERT
  WITH CHECK (true);

-- Optional: Add a policy to prevent updates/deletes
-- This keeps the leaderboard immutable after scores are posted
CREATE POLICY "No updates allowed"
  ON leaderboard
  FOR UPDATE
  USING (false);

CREATE POLICY "No deletes allowed"
  ON leaderboard
  FOR DELETE
  USING (false);

-- Verify the table was created
SELECT
  table_name,
  column_name,
  data_type,
  is_nullable
FROM information_schema.columns
WHERE table_name = 'leaderboard'
ORDER BY ordinal_position;

-- Show sample query to verify it works
-- SELECT * FROM leaderboard ORDER BY score DESC LIMIT 10;
