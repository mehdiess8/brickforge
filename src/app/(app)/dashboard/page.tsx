import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Dashboard | BrickForge",
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const displayName =
    user?.user_metadata?.display_name ||
    user?.email?.split("@")[0] ||
    "Builder";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">
          Welcome back, <span className="text-primary">{displayName}</span>!
        </h1>
        <p className="mt-1 text-muted-foreground">
          Ready to build something awesome? Your designs will appear here.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-muted-foreground/25 p-12 text-center">
          <p className="text-lg font-semibold text-muted-foreground">
            No designs yet
          </p>
          <p className="mt-1 text-sm text-muted-foreground/75">
            Start a conversation to create your first LEGO design
          </p>
        </div>
      </div>
    </div>
  );
}
