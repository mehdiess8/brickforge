import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import LegoViewer from "@/components/viewer/lego-viewer";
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

  // Use demo model when design has no model data yet
  const modelUrl = typedDesign.model_data
    ? `/ldraw/models/demo-house.ldr` // TODO: Phase 3 will add JSON-to-scene pipeline
    : `/ldraw/models/demo-house.ldr`;

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard"
          className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-muted transition-colors"
          aria-label="Back to designs"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <h1 className="text-xl font-bold">{typedDesign.name}</h1>
      </div>

      {/* Viewer */}
      <div className="h-[calc(100vh-10rem)] w-full overflow-hidden rounded-xl border">
        <LegoViewer modelUrl={modelUrl} />
      </div>
    </div>
  );
}
