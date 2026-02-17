-- Add model_data column to store 3D model JSON (BrickForgeModel format)
ALTER TABLE public.designs ADD COLUMN IF NOT EXISTS model_data jsonb;
