import { Suspense } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LoginForm } from "@/components/auth/login-form";

export const metadata = {
  title: "Sign in - BrickForge",
  description: "Sign in to your BrickForge account",
};

export default function LoginPage() {
  return (
    <Card className="w-full max-w-[400px] rounded-2xl shadow-lg border-0 shadow-black/5">
      <CardHeader className="text-center space-y-1">
        <CardTitle className="text-2xl font-bold">Welcome back!</CardTitle>
        <CardDescription>
          Sign in to continue building amazing things
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Suspense>
          <LoginForm />
        </Suspense>
      </CardContent>
    </Card>
  );
}
