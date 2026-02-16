"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface CreateDesignDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateDesignDialog({ open, onOpenChange }: CreateDesignDialogProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const trimmed = name.trim();
    if (trimmed.length === 0) {
      setError("Design name is required");
      return;
    }
    if (trimmed.length > 100) {
      setError("Design name must be 100 characters or less");
      return;
    }

    setLoading(true);
    setError("");

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      toast.error("You must be logged in to create a design");
      setLoading(false);
      return;
    }

    const { error: insertError } = await supabase
      .from("designs")
      .insert({
        user_id: user.id,
        name: trimmed,
        data: {},
        part_count: 0,
      })
      .select()
      .single();

    setLoading(false);

    if (insertError) {
      toast.error("Failed to create design. Please try again.");
      return;
    }

    toast.success("Design created!");
    setName("");
    onOpenChange(false);
    router.refresh();
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setName("");
      setError("");
    }
    onOpenChange(nextOpen);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create a new design</DialogTitle>
            <DialogDescription>
              Give your LEGO creation a name to get started.
            </DialogDescription>
          </DialogHeader>

          <div className="my-4">
            <Label htmlFor="design-name">Design name</Label>
            <Input
              id="design-name"
              placeholder="e.g. Medieval Castle, Space Station..."
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError("");
              }}
              maxLength={100}
              autoFocus
              className="mt-1.5"
            />
            {error && (
              <p className="mt-1 text-sm text-destructive">{error}</p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading || name.trim().length === 0}>
              {loading ? "Creating..." : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
