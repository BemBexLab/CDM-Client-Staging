-- Migration: add dcid to vehicles (non-destructive)
ALTER TABLE IF EXISTS vehicles
ADD COLUMN IF NOT EXISTS dcid text;
