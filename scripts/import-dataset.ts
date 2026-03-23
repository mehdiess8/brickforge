/**
 * One-time import of StableText2Brick dataset into Supabase.
 *
 * Usage:
 *   OPENAI_API_KEY=sk-... npx tsx scripts/import-dataset.ts
 *
 * Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local
 */

import { createClient } from '@supabase/supabase-js';
import OpenAI from 'openai';

// ── Config ──────────────────────────────────────────────────────────────
const DATASET_URL =
  'https://datasets-server.huggingface.co/rows?dataset=AvaLovelace/StableText2Brick&config=default&split=train';
const PAGE_SIZE = 100; // HuggingFace rows API max per page
const MIN_BRICKS = 20;
const MAX_BRICKS = 200;
const EMBEDDING_BATCH = 100; // rows per embedding+insert batch
const EMBEDDING_MODEL = 'text-embedding-3-small';

// ShapeNet category_id → human-readable name
const CATEGORY_MAP: Record<string, string> = {
  '02691156': 'airplane',
  '02747177': 'trash_bin',
  '02773838': 'bag',
  '02801938': 'basket',
  '02808440': 'bathtub',
  '02818832': 'bed',
  '02828884': 'bench',
  '02871439': 'bookshelf',
  '02876657': 'bottle',
  '02880940': 'bowl',
  '02924116': 'bus',
  '02933112': 'cabinet',
  '02942699': 'camera',
  '02946921': 'can',
  '02954340': 'cap',
  '02958343': 'car',
  '02992529': 'cellphone',
  '03001627': 'chair',
  '03046257': 'clock',
  '03085013': 'keyboard',
  '03207941': 'dishwasher',
  '03211117': 'display',
  '03261776': 'earphone',
  '03325088': 'faucet',
  '03337140': 'file_cabinet',
  '03467517': 'guitar',
  '03513137': 'helmet',
  '03593526': 'jar',
  '03624134': 'knife',
  '03636649': 'lamp',
  '03642806': 'laptop',
  '03691459': 'loudspeaker',
  '03710193': 'mailbox',
  '03759954': 'microphone',
  '03761084': 'microwaves',
  '03790512': 'motorcycle',
  '03797390': 'mug',
  '03928116': 'piano',
  '03938244': 'pillow',
  '03948459': 'pistol',
  '03991062': 'pot',
  '04004475': 'printer',
  '04074963': 'remote',
  '04090263': 'rifle',
  '04099429': 'rocket',
  '04225987': 'skateboard',
  '04256520': 'sofa',
  '04330267': 'stove',
  '04379243': 'table',
  '04401088': 'telephone',
  '04460130': 'tower',
  '04468005': 'train',
  '04530566': 'vessel',
  '04554684': 'washer',
};

// ── Clients ─────────────────────────────────────────────────────────────
// Load .env.local
import { readFileSync } from 'fs';
import { resolve } from 'path';

function loadEnv() {
  try {
    const envPath = resolve(process.cwd(), '.env.local');
    const content = readFileSync(envPath, 'utf-8');
    for (const line of content.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      const value = trimmed.slice(eqIdx + 1).trim();
      if (!process.env[key]) {
        process.env[key] = value;
      }
    }
  } catch {
    // .env.local not found, rely on env vars
  }
}

loadEnv();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const openaiKey = process.env.OPENAI_API_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}
if (!openaiKey) {
  console.error('Missing OPENAI_API_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);
const openai = new OpenAI({ apiKey: openaiKey });

// ── Helpers ─────────────────────────────────────────────────────────────

function countBricks(bricksText: string): number {
  return bricksText.split('\n').filter((l) => l.trim().length > 0).length;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry<T>(
  fn: () => Promise<T>,
  label: string,
  maxRetries = 5,
): Promise<T> {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: any) {
      const is429 = err?.message?.includes('429') || err?.status === 429;
      if (attempt === maxRetries || !is429) throw err;
      const delay = Math.min(2000 * 2 ** attempt, 60000); // 2s, 4s, 8s, 16s, 32s, max 60s
      console.log(`[${label}] Rate limited, retrying in ${delay / 1000}s (attempt ${attempt + 1}/${maxRetries})...`);
      await sleep(delay);
    }
  }
  throw new Error('unreachable');
}

async function fetchPage(offset: number): Promise<{ rows: any[]; total: number }> {
  return fetchWithRetry(async () => {
    const url = `${DATASET_URL}&offset=${offset}&length=${PAGE_SIZE}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HuggingFace API error: ${res.status} ${res.statusText}`);
    const data = await res.json();
    return { rows: data.rows, total: data.num_rows_total };
  }, `fetchPage(${offset})`);
}

async function embedTexts(texts: string[]): Promise<number[][]> {
  return fetchWithRetry(async () => {
    const res = await openai.embeddings.create({
      model: EMBEDDING_MODEL,
      input: texts,
    });
    return res.data.map((d) => d.embedding);
  }, 'embedTexts');
}

// ── Main ────────────────────────────────────────────────────────────────

async function main() {
  // Check how many rows already imported
  const { count: existingCount } = await supabase
    .from('brick_structures')
    .select('id', { count: 'exact', head: true });

  console.log(`Existing rows in brick_structures: ${existingCount ?? 0}`);

  // Load already-imported structure_ids for resume support
  const importedIds = new Set<string>();
  if ((existingCount ?? 0) > 0) {
    let from = 0;
    const pageSize = 1000;
    while (true) {
      const { data } = await supabase
        .from('brick_structures')
        .select('structure_id')
        .range(from, from + pageSize - 1);
      if (!data || data.length === 0) break;
      for (const r of data) importedIds.add(r.structure_id);
      from += data.length;
      if (data.length < pageSize) break;
    }
    console.log(`Loaded ${importedIds.size} already-imported structure_ids (will skip duplicates)`);
  }

  // Fetch first page to get total
  const { rows: firstRows, total } = await fetchPage(0);
  console.log(`Dataset total: ${total} rows`);

  let imported = 0;
  let skippedFilter = 0;
  let skippedDupe = 0;
  let batch: {
    structure_id: string;
    category: string;
    caption: string;
    bricks: string;
    brick_count: number;
  }[] = [];

  for (let offset = 0; offset < total; offset += PAGE_SIZE) {
    const { rows } = offset === 0 ? { rows: firstRows } : await fetchPage(offset);

    for (const entry of rows) {
      const row = entry.row;

      // Skip already imported
      if (importedIds.has(row.structure_id)) {
        skippedDupe++;
        continue;
      }

      const brickCount = countBricks(row.bricks);

      // Filter by brick count
      if (brickCount < MIN_BRICKS || brickCount > MAX_BRICKS) {
        skippedFilter++;
        continue;
      }

      const category = CATEGORY_MAP[row.category_id] ?? row.category_id;
      const caption = Array.isArray(row.captions) ? row.captions[0] : row.captions;

      batch.push({
        structure_id: row.structure_id,
        category,
        caption,
        bricks: row.bricks,
        brick_count: brickCount,
      });

      // Process batch when full
      if (batch.length >= EMBEDDING_BATCH) {
        await processBatch(batch);
        imported += batch.length;
        batch = [];
        console.log(`Progress: ${imported} imported, ${skippedFilter} filtered, ${skippedDupe} dupes, offset=${offset}`);
      }
    }

    // Throttle HuggingFace requests — 500ms between pages
    await sleep(500);
  }

  // Final batch
  if (batch.length > 0) {
    await processBatch(batch);
    imported += batch.length;
  }

  console.log(`\nDone! Imported ${imported} new rows, skipped ${skippedFilter} (filter) + ${skippedDupe} (already imported).`);
}

async function processBatch(
  batch: {
    structure_id: string;
    category: string;
    caption: string;
    bricks: string;
    brick_count: number;
  }[],
) {
  // Generate embeddings for all captions in batch
  const captions = batch.map((r) => r.caption);
  const embeddings = await embedTexts(captions);

  // Build rows with embeddings
  const rows = batch.map((r, i) => ({
    structure_id: r.structure_id,
    category: r.category,
    caption: r.caption,
    bricks: r.bricks,
    brick_count: r.brick_count,
    embedding: JSON.stringify(embeddings[i]),
  }));

  // Upsert into Supabase
  const { error } = await supabase
    .from('brick_structures')
    .upsert(rows, { onConflict: 'structure_id' });

  if (error) {
    console.error('Supabase insert error:', error.message);
    throw error;
  }
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
