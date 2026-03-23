'use client';

import ReactMarkdown from 'react-markdown';
import { cn } from '@/lib/utils';

export interface ChatMessageData {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: Date;
}

interface ChatMessageProps {
  message: ChatMessageData;
}

function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);

  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.floor(diffHr / 24)}d ago`;
}

export default function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user';

  return (
    <div
      className={cn('flex flex-col gap-1', isUser ? 'items-end' : 'items-start')}
    >
      <span className="text-xs font-medium text-muted-foreground">
        {isUser ? 'You' : 'BrickForge AI'}
      </span>
      <div
        className={cn(
          'max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
          isUser
            ? 'bg-primary text-primary-foreground rounded-br-md'
            : 'bg-muted text-foreground rounded-bl-md',
        )}
      >
        <ReactMarkdown
          components={{
            p: ({ children }) => <p className="mb-1.5 last:mb-0">{children}</p>,
            strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
            ul: ({ children }) => <ul className="list-disc pl-4 mb-1.5">{children}</ul>,
            ol: ({ children }) => <ol className="list-decimal pl-4 mb-1.5">{children}</ol>,
            li: ({ children }) => <li className="mb-0.5">{children}</li>,
          }}
        >
          {message.content}
        </ReactMarkdown>
      </div>
      <span className="text-[10px] text-muted-foreground/60">
        {formatRelativeTime(message.createdAt)}
      </span>
    </div>
  );
}
