'use client';

import { Castle, Car, Home, Rocket, Bot, Ship, TreePine, Flame } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface StarterPrompt {
  icon: LucideIcon;
  text: string;
}

const STARTER_PROMPTS: StarterPrompt[] = [
  { icon: Castle, text: 'A small medieval castle' },
  { icon: Car, text: 'A race car' },
  { icon: Home, text: 'A cozy house with a garden' },
  { icon: Rocket, text: 'A space rocket' },
  { icon: Bot, text: 'A friendly robot' },
  { icon: Ship, text: 'A pirate ship' },
  { icon: TreePine, text: 'A treehouse' },
  { icon: Flame, text: 'A fire truck' },
];

interface StarterPromptsProps {
  onSelect: (prompt: string) => void;
}

export default function StarterPrompts({ onSelect }: StarterPromptsProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-8">
      <h3 className="mb-2 text-base font-semibold text-foreground">
        What do you want to build?
      </h3>
      <p className="mb-6 text-sm text-muted-foreground">
        Describe anything and BrickForge AI will design it in LEGO
      </p>
      <div className="grid w-full max-w-sm grid-cols-2 gap-2">
        {STARTER_PROMPTS.map((prompt) => {
          const Icon = prompt.icon;
          return (
            <button
              key={prompt.text}
              onClick={() => onSelect(prompt.text)}
              className="flex items-center gap-2.5 rounded-xl border border-border bg-background px-3 py-2.5 text-left text-sm transition-colors hover:bg-muted"
            >
              <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span className="text-foreground">{prompt.text}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
