"use client";

import { useState } from "react";
import { DesignCard } from "./design-card";
import { DashboardHeader } from "./dashboard-header";
import { EmptyState } from "./empty-state";
import { CreateDesignDialog } from "./create-design-dialog";
import type { Design } from "@/types/database";

interface DashboardContentProps {
  designs: Design[];
}

export function DashboardContent({ designs }: DashboardContentProps) {
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <div className="space-y-6">
      <DashboardHeader
        designCount={designs.length}
        onNewDesignClick={() => setCreateOpen(true)}
      />

      {designs.length === 0 ? (
        <EmptyState onCreateClick={() => setCreateOpen(true)} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {designs.map((design) => (
            <DesignCard key={design.id} design={design} />
          ))}
        </div>
      )}

      <CreateDesignDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}
