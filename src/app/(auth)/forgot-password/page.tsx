import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata = {
  title: "Forgot password - BrickForge",
  description: "Reset your BrickForge password",
};

export default function ForgotPasswordPage() {
  return (
    <Card className="w-full max-w-[400px] rounded-2xl shadow-lg border-0 shadow-black/5">
      <CardHeader className="text-center space-y-1">
        <CardTitle className="text-2xl font-bold">Forgot password?</CardTitle>
        <CardDescription>
          No worries, we&apos;ll send you a reset link
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ForgotPasswordForm />
      </CardContent>
    </Card>
  );
}
