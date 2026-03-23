'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import ChatMessages from '@/components/chat/chat-messages';
import ChatInput from '@/components/chat/chat-input';
import StarterPrompts from '@/components/chat/starter-prompts';
import ModelStats from '@/components/chat/model-stats';
import { useDesignStore } from '@/stores/design-store';
import { saveIteration, loadChatHistory, loadDesignModel, loadDesignVoxelGrid } from '@/lib/ai/persistence';
import type { ChatMessageData } from '@/components/chat/chat-message';
import type { BrickForgeModel } from '@/types/ldraw';
import type { VoxelGrid } from '@/types/voxel';

interface ChatPanelProps {
  designId: string;
}

export default function ChatPanel({ designId }: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessageData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saved'>('idle');
  const setModel = useDesignStore((s) => s.setModel);
  const setVoxelGrid = useDesignStore((s) => s.setVoxelGrid);
  const setGenerating = useDesignStore((s) => s.setGenerating);
  const currentModel = useDesignStore((s) => s.model);
  const currentVoxelGrid = useDesignStore((s) => s.voxelGrid);
  const historyLoaded = useRef(false);

  // Load chat history and model on mount
  useEffect(() => {
    if (historyLoaded.current) return;
    historyLoaded.current = true;

    async function loadHistory() {
      const [history, model, voxelGrid] = await Promise.all([
        loadChatHistory(designId),
        loadDesignModel(designId),
        loadDesignVoxelGrid(designId),
      ]);

      if (history.length > 0) {
        const loaded: ChatMessageData[] = history.map((msg) => ({
          id: msg.id,
          role: msg.role as 'user' | 'assistant',
          content: msg.content,
          createdAt: new Date(msg.created_at),
        }));
        setMessages(loaded);
      }

      if (model) {
        setModel(model);
      }
      if (voxelGrid) {
        setVoxelGrid(voxelGrid);
      }
    }

    loadHistory();
  }, [designId, setModel, setVoxelGrid]);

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
            currentVoxelGrid,
          }),
        });

        if (!res.ok) {
          throw new Error(`Chat API error: ${res.status}`);
        }

        const data = await res.json() as {
          text: string;
          model: BrickForgeModel | null;
          voxelGrid: VoxelGrid | null;
          validation: unknown;
        };

        const assistantMessage: ChatMessageData = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: data.text || 'Here is your LEGO design!',
          createdAt: new Date(),
        };

        setMessages((prev) => [...prev, assistantMessage]);

        // Sync structured model + voxel grid to design store
        if (data.model) {
          setModel(data.model);
          if (data.voxelGrid) {
            setVoxelGrid(data.voxelGrid);
          }

          // Auto-save iteration to database (includes voxel grid)
          await saveIteration(
            designId,
            text,
            assistantMessage.content,
            data.model,
            data.voxelGrid ?? undefined,
          );

          setSaveStatus('saved');
          setTimeout(() => setSaveStatus('idle'), 2000);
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
    [isLoading, messages, designId, currentModel, currentVoxelGrid, setModel, setVoxelGrid, setGenerating],
  );

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between">
        <ModelStats />
        {saveStatus === 'saved' && (
          <span className="mr-3 text-xs text-muted-foreground animate-in fade-in">
            Saved
          </span>
        )}
      </div>

      {messages.length === 0 ? (
        <StarterPrompts onSelect={sendMessage} />
      ) : (
        <ChatMessages messages={messages} isStreaming={isLoading} />
      )}

      <ChatInput onSend={sendMessage} isDisabled={isLoading} />
    </div>
  );
}
