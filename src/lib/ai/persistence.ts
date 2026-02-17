import { createClient } from '@/lib/supabase/client';
import type { BrickForgeModel } from '@/types/ldraw';
import type { ChatMessageRow } from '@/types/database';

/**
 * Save a design iteration: user message, assistant response, and updated model.
 * Inserts chat messages and updates the design's model_data + iteration tracking.
 */
export async function saveIteration(
  designId: string,
  userMessage: string,
  assistantMessage: string,
  model: BrickForgeModel,
) {
  const supabase = createClient();

  // Insert user message
  const { error: userError } = await supabase.from('chat_messages').insert({
    design_id: designId,
    role: 'user',
    content: userMessage,
  });
  if (userError) console.error('[persistence] Failed to save user message:', userError);

  // Insert assistant message with model snapshot
  const { error: assistantError } = await supabase.from('chat_messages').insert({
    design_id: designId,
    role: 'assistant',
    content: assistantMessage,
    model_snapshot: model,
  });
  if (assistantError) console.error('[persistence] Failed to save assistant message:', assistantError);

  // Update design: model_data, iteration_count, last_prompt
  await supabase
    .from('designs')
    .update({
      model_data: model,
      last_prompt: userMessage,
      part_count: model.parts.length,
      updated_at: new Date().toISOString(),
    })
    .eq('id', designId);

  // Increment iteration_count
  const { data: current } = await supabase
    .from('designs')
    .select('iteration_count')
    .eq('id', designId)
    .single();

  if (current) {
    await supabase
      .from('designs')
      .update({ iteration_count: (current.iteration_count ?? 0) + 1 })
      .eq('id', designId);
  }
}

/**
 * Load chat history for a design, ordered by creation time.
 */
export async function loadChatHistory(
  designId: string,
): Promise<ChatMessageRow[]> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from('chat_messages')
    .select('*')
    .eq('design_id', designId)
    .order('created_at', { ascending: true });

  if (error) {
    console.error('[persistence] Failed to load chat history:', error);
    return [];
  }

  return (data ?? []) as ChatMessageRow[];
}

/**
 * Load the latest model_data for a design.
 */
export async function loadDesignModel(
  designId: string,
): Promise<BrickForgeModel | null> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from('designs')
    .select('model_data')
    .eq('id', designId)
    .single();

  if (error || !data) return null;
  return data.model_data as BrickForgeModel | null;
}

/**
 * Fork a design: duplicate the design and copy all chat messages.
 */
export async function forkDesign(
  sourceDesignId: string,
  userId: string,
): Promise<string | null> {
  const supabase = createClient();

  // Fetch source design
  const { data: source } = await supabase
    .from('designs')
    .select('name, model_data, part_count')
    .eq('id', sourceDesignId)
    .single();

  if (!source) return null;

  // Create forked design
  const { data: newDesign, error: insertError } = await supabase
    .from('designs')
    .insert({
      user_id: userId,
      name: `${source.name} (fork)`,
      data: {},
      model_data: source.model_data,
      part_count: source.part_count ?? 0,
      iteration_count: 0,
    })
    .select('id')
    .single();

  if (insertError || !newDesign) return null;

  // Copy chat messages from source to new design
  const { data: sourceMessages } = await supabase
    .from('chat_messages')
    .select('role, content, parts, model_snapshot')
    .eq('design_id', sourceDesignId)
    .order('created_at', { ascending: true });

  if (sourceMessages && sourceMessages.length > 0) {
    const copiedMessages = sourceMessages.map((msg) => ({
      design_id: newDesign.id,
      role: msg.role,
      content: msg.content,
      parts: msg.parts,
      model_snapshot: msg.model_snapshot,
    }));

    await supabase.from('chat_messages').insert(copiedMessages);
  }

  return newDesign.id;
}
