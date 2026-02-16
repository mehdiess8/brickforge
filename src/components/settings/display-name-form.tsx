"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod/v4";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const displayNameSchema = z.object({
  displayName: z
    .string()
    .min(1, "Display name is required")
    .max(50, "Display name must be 50 characters or less"),
});

type DisplayNameFormValues = z.infer<typeof displayNameSchema>;

interface DisplayNameFormProps {
  userId: string;
  currentDisplayName: string;
}

export function DisplayNameForm({
  userId,
  currentDisplayName,
}: DisplayNameFormProps) {
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<DisplayNameFormValues>({
    resolver: zodResolver(displayNameSchema),
    defaultValues: {
      displayName: currentDisplayName,
    },
  });

  async function onSubmit(data: DisplayNameFormValues) {
    setIsLoading(true);
    try {
      const supabase = createClient();

      // Update profile table
      const { error: profileError } = await supabase
        .from("profiles")
        .update({ display_name: data.displayName })
        .eq("id", userId);

      if (profileError) throw profileError;

      // Update user metadata
      const { error: authError } = await supabase.auth.updateUser({
        data: { display_name: data.displayName },
      });

      if (authError) throw authError;

      toast.success("Display name updated!");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update display name"
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-bold">Display Name</CardTitle>
        <CardDescription>
          This is how other builders will see you.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="flex gap-3">
          <div className="flex-1 space-y-1">
            <Label htmlFor="displayName" className="sr-only">
              Display name
            </Label>
            <Input
              id="displayName"
              placeholder="Your display name"
              {...register("displayName")}
            />
            {errors.displayName && (
              <p className="text-sm text-destructive">
                {errors.displayName.message}
              </p>
            )}
          </div>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? "Saving..." : "Save"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
