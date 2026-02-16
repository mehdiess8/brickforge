import { createClient } from "@/lib/supabase/server";
import { DashboardContent } from "@/components/dashboard/dashboard-content";
import type { Design } from "@/types/database";

export const metadata = {
  title: "Dashboard | BrickForge",
};

export default async function DashboardPage() {
  const supabase = await createClient();

  const { data: designs } = await supabase
    .from("designs")
    .select("*")
    .order("updated_at", { ascending: false });

  const typedDesigns = (designs ?? []) as Design[];

  return <DashboardContent designs={typedDesigns} />;
}
