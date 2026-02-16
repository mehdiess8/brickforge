import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SignupForm } from "@/components/auth/signup-form";

export const metadata = {
  title: "Sign up - BrickForge",
  description: "Create your BrickForge account",
};

export default function SignupPage() {
  return (
    <Card className="w-full max-w-[400px] rounded-2xl shadow-lg border-0 shadow-black/5">
      <CardHeader className="text-center space-y-1">
        <CardTitle className="text-2xl font-bold">Join the fun!</CardTitle>
        <CardDescription>
          Let&apos;s build something awesome together
        </CardDescription>
      </CardHeader>
      <CardContent>
        <SignupForm />
      </CardContent>
    </Card>
  );
}
