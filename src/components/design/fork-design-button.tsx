'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { forkDesign } from '@/lib/ai/persistence';

interface ForkDesignButtonProps {
  designId: string;
  userId: string;
}

export function ForkDesignButton({ designId, userId }: ForkDesignButtonProps) {
  const [isForking, setIsForking] = useState(false);
  const router = useRouter();

  const handleFork = async () => {
    setIsForking(true);
    try {
      const newId = await forkDesign(designId, userId);
      if (newId) {
        router.push(`/dashboard/designs/${newId}`);
      }
    } catch (err) {
      console.error('Failed to fork design:', err);
    } finally {
      setIsForking(false);
    }
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleFork}
      disabled={isForking}
      className="gap-1.5 text-muted-foreground"
    >
      <Copy className="h-3.5 w-3.5" />
      {isForking ? 'Forking...' : 'Fork'}
    </Button>
  );
}
