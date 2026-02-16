"use client";

import { useEffect, useState } from "react";
import { Blocks } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const WELCOMED_KEY = "brickforge_welcomed";

export function WelcomeModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const welcomed = localStorage.getItem(WELCOMED_KEY);
    if (!welcomed) {
      setOpen(true);
    }
  }, []);

  function handleDismiss() {
    localStorage.setItem(WELCOMED_KEY, "true");
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 sm:mx-0">
            <Blocks className="h-7 w-7 text-primary" />
          </div>
          <DialogTitle className="text-xl">Welcome to BrickForge!</DialogTitle>
          <DialogDescription asChild>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>
                Describe any LEGO build you can imagine and we will create
                step-by-step instructions for you -- complete with a real parts
                list.
              </p>
              <p>
                Your designs are saved automatically so you can come back
                anytime to refine or rebuild.
              </p>
            </div>
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button onClick={handleDismiss} className="w-full sm:w-auto">
            Got it, let&apos;s build!
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
