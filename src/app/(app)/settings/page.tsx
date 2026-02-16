import { createClient } from "@/lib/supabase/server";
import { DisplayNameForm } from "@/components/settings/display-name-form";
import { ChangePasswordForm } from "@/components/settings/change-password-form";
import { DeleteAccountSection } from "@/components/settings/delete-account-section";

export const metadata = {
  title: "Settings | BrickForge",
};

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user!.id)
    .single();

  const displayName =
    profile?.display_name ||
    user?.user_metadata?.display_name ||
    user?.email?.split("@")[0] ||
    "";

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Settings</h1>
        <p className="mt-1 text-muted-foreground">
          Tweak your builder profile
        </p>
      </div>

      <div className="max-w-2xl space-y-6">
        <DisplayNameForm userId={user!.id} currentDisplayName={displayName} />
        <ChangePasswordForm />
        <DeleteAccountSection />
      </div>
    </div>
  );
}
