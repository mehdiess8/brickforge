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
  created_at: string;
  updated_at: string;
};
