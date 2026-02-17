export type Profile = {
  id: string;
  display_name: string;
  created_at: string;
  updated_at: string;
};

import type { BrickForgeModel } from "@/types/ldraw";

export type Design = {
  id: string;
  user_id: string;
  name: string;
  data: Record<string, unknown>;
  model_data: BrickForgeModel | null;
  thumbnail_path: string | null;
  part_count: number;
  iteration_count: number;
  last_prompt: string | null;
  created_at: string;
  updated_at: string;
};

export type ChatMessageRow = {
  id: string;
  design_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  parts: unknown | null;
  model_snapshot: BrickForgeModel | null;
  created_at: string;
};
