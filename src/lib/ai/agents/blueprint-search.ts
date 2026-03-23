/**
 * Semantic search over the StableText2Brick dataset using pgvector.
 *
 * Embeds user queries with OpenAI text-embedding-3-small, then searches
 * Supabase for the closest brick structures by cosine similarity.
 */

import OpenAI from 'openai';
import { createAdminClient } from '@/lib/supabase/admin';

const EMBEDDING_MODEL = 'text-embedding-3-small' as const;
const SIMILARITY_THRESHOLD = 0.42;

export interface BrickMatch {
  id: string;
  category: string;
  caption: string;
  bricks: string;
  brick_count: number;
  similarity: number;
}

let openaiClient: OpenAI | null = null;

function getOpenAI(): OpenAI {
  if (!openaiClient) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY is not set');
    }
    openaiClient = new OpenAI({ apiKey });
  }
  return openaiClient;
}

/**
 * Embed a text query into a 1536-dim vector.
 */
async function embedQuery(text: string): Promise<number[]> {
  const openai = getOpenAI();
  const res = await openai.embeddings.create({
    model: EMBEDDING_MODEL,
    input: text,
  });
  return res.data[0].embedding;
}

/**
 * Search for brick structures matching a text query.
 * Returns results sorted by similarity (highest first).
 */
export async function searchBrickStructures(
  query: string,
  limit: number = 5,
): Promise<BrickMatch[]> {
  const embedding = await embedQuery(query);
  const supabase = createAdminClient();

  const { data, error } = await supabase.rpc('match_brick_structures', {
    query_embedding: JSON.stringify(embedding),
    match_count: limit,
  });

  if (error) {
    console.error('[blueprint-search] Supabase RPC error:', error.message);
    throw error;
  }

  return (data ?? []) as BrickMatch[];
}

/**
 * Find the best matching brick structure for a query.
 * Returns null if no match exceeds the similarity threshold.
 */
export async function findBestMatch(
  query: string,
  threshold: number = SIMILARITY_THRESHOLD,
): Promise<BrickMatch | null> {
  const results = await searchBrickStructures(query, 1);

  if (results.length === 0) return null;

  const best = results[0];
  if (best.similarity < threshold) {
    console.log(
      `[blueprint-search] Best match "${best.caption}" (similarity: ${best.similarity.toFixed(3)}) below threshold ${threshold}`,
    );
    return null;
  }

  return best;
}
