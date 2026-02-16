import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata = {
  title: "Reset password - BrickForge",
  description: "Set a new password for your BrickForge account",
};

export default function ResetPasswordPage() {
  return (
    <Card className="w-full max-w-[400px] rounded-2xl shadow-lg border-0 shadow-black/5">
      <CardHeader className="text-center space-y-1">
        <CardTitle className="text-2xl font-bold">Reset password</CardTitle>
        <CardDescription>Choose a new password for your account</CardDescription>
      </CardHeader>
      <CardContent>
        <ResetPasswordForm />
      </CardContent>
    </Card>
  );
}
