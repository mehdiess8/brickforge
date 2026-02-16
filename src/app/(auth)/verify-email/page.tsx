import Link from "next/link";
import { Mail } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Verify your email - BrickForge",
  description: "Check your email to verify your BrickForge account",
};

export default function VerifyEmailPage() {
  return (
    <Card className="w-full max-w-[400px] rounded-2xl shadow-lg border-0 shadow-black/5">
      <CardHeader className="text-center space-y-4">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
          <Mail className="h-8 w-8 text-blue-500" />
        </div>
        <div className="space-y-1">
          <CardTitle className="text-2xl font-bold">
            Check your email!
          </CardTitle>
          <CardDescription className="text-base">
            We sent a verification link to your email. Click it to activate your
            account and start building.
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 text-center">
        <p className="text-sm text-muted-foreground">
          Didn&apos;t receive the email? Check your spam folder or try signing
          up again.
        </p>
        <Button asChild variant="outline" className="w-full">
          <Link href="/login">Already verified? Sign in</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
