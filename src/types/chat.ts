import type { BrickForgeModel } from './ldraw';

/**
 * Chat-specific types for the AI design engine.
 */

/** A single design iteration produced by the AI. */
export interface DesignIteration {
  id: string;
  model: BrickForgeModel;
  prompt: string;
  response: string;
  createdAt: string;
}

/** Role for a chat message. */
export type ChatRole = 'user' | 'assistant';

/** A chat message with optional model snapshot attached. */
export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  createdAt?: Date;
  /** The BrickForge model state at this point in conversation, if any. */
  modelSnapshot?: BrickForgeModel | null;
}
