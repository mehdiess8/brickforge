import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { TopNav } from "@/components/layout/top-nav";
import { OfflineBanner } from "@/components/layout/offline-banner";
import { WelcomeModal } from "@/components/layout/welcome-modal";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const displayName =
    user.user_metadata?.display_name ||
    user.email?.split("@")[0] ||
    "Builder";

  return (
    <div className="flex min-h-screen flex-col">
      <OfflineBanner />
      <TopNav
        displayName={displayName}
        email={user.email || ""}
      />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        {children}
      </main>
      <WelcomeModal />
    </div>
  );
}
