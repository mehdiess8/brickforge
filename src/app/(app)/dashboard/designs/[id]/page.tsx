import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import DesignWorkspace from "@/components/design/design-workspace";
import type { Design } from "@/types/database";

interface DesignPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: DesignPageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: design } = await supabase
    .from("designs")
    .select("name")
    .eq("id", id)
    .single();

  return {
    title: design ? `${design.name} | BrickForge` : "Design | BrickForge",
  };
}

export default async function DesignPage({ params }: DesignPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  // Auth check: getUser() verifies JWT server-side
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    notFound();
  }

  const { data: design } = await supabase
    .from("designs")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!design) {
    notFound();
  }

  const typedDesign = design as Design;

  return <DesignWorkspace designId={id} designName={typedDesign.name} userId={user.id} />;
}
