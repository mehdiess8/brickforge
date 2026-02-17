'use client';

import { useState, useCallback } from 'react';
import ChatMessages from '@/components/chat/chat-messages';
import ChatInput from '@/components/chat/chat-input';
import StarterPrompts from '@/components/chat/starter-prompts';
import ModelStats from '@/components/chat/model-stats';
import { useDesignStore } from '@/stores/design-store';
import type { ChatMessageData } from '@/components/chat/chat-message';
import type { BrickForgeModel } from '@/types/ldraw';

interface ChatPanelProps {
  designId: string;
}

export default function ChatPanel({ designId }: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessageData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const setModel = useDesignStore((s) => s.setModel);
  const setGenerating = useDesignStore((s) => s.setGenerating);
  const currentModel = useDesignStore((s) => s.model);

  const sendMessage = useCallback(
    async (text: string) => {
      if (isLoading) return;

      const userMessage: ChatMessageData = {
        id: crypto.randomUUID(),
        role: 'user',
        content: text,
        createdAt: new Date(),
      };

      setMessages((prev) => [...prev, userMessage]);
      setIsLoading(true);
      setGenerating(true);

      try {
        // Build messages in AI SDK format for the API
        const apiMessages = [...messages, userMessage].map((m) => ({
          role: m.role,
          content: m.content,
        }));

        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: apiMessages,
            designId,
            currentModel,
          }),
        });

        if (!res.ok) {
          throw new Error(`Chat API error: ${res.status}`);
        }

        const data = await res.json() as {
          text: string;
          model: BrickForgeModel | null;
          validation: unknown;
        };

        const assistantMessage: ChatMessageData = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: data.text || 'Here is your LEGO design!',
          createdAt: new Date(),
        };

        setMessages((prev) => [...prev, assistantMessage]);

        // Sync structured model output to design store for viewer rendering
        if (data.model) {
          setModel(data.model);
        }
      } catch (err) {
        const errorMessage: ChatMessageData = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: `Sorry, something went wrong. ${err instanceof Error ? err.message : 'Please try again.'}`,
          createdAt: new Date(),
        };
        setMessages((prev) => [...prev, errorMessage]);
      } finally {
        setIsLoading(false);
        setGenerating(false);
      }
    },
    [isLoading, messages, designId, currentModel, setModel, setGenerating],
  );

  return (
    <div className="flex h-full flex-col">
      <ModelStats />

      {messages.length === 0 ? (
        <StarterPrompts onSelect={sendMessage} />
      ) : (
        <ChatMessages messages={messages} isStreaming={isLoading} />
      )}

      <ChatInput onSend={sendMessage} isDisabled={isLoading} />
    </div>
  );
}
