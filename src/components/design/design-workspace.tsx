'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import LegoViewer from '@/components/viewer/lego-viewer';
import ChatPanel from '@/components/chat/chat-panel';
import DesignHistory from '@/components/design/design-history';
import { ForkDesignButton } from '@/components/design/fork-design-button';
import { useDesignStore } from '@/stores/design-store';

interface DesignWorkspaceProps {
  designId: string;
  designName: string;
  userId: string;
}

export default function DesignWorkspace({ designId, designName, userId }: DesignWorkspaceProps) {
  useEffect(() => {
    useDesignStore.getState().setDesignId(designId);
    return () => {
      useDesignStore.getState().clear();
    };
  }, [designId]);

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      {/* Header bar */}
      <div className="flex items-center gap-3 border-b border-border px-4 py-2">
        <Link
          href="/dashboard"
          className="flex h-8 w-8 items-center justify-center rounded-md transition-colors hover:bg-muted"
          aria-label="Back to designs"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <h1 className="text-lg font-bold">{designName}</h1>
        <ForkDesignButton designId={designId} userId={userId} />
      </div>

      {/* Split layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: 3D Viewer */}
        <div className="relative flex-1">
          <LegoViewer />
          <DesignHistory />
        </div>

        {/* Right: Chat Sidebar */}
        <div className="flex w-[400px] flex-col border-l border-border">
          <ChatPanel designId={designId} />
        </div>
      </div>
    </div>
  );
}
