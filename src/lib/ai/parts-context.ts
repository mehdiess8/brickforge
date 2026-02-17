import { readFile } from 'fs/promises';
import { join } from 'path';

/**
 * Condensed parts catalog builder for AI prompt context.
 * Loads the parts manifest, groups by category, and returns a
 * compact string representation within ~5KB budget.
 */

interface ManifestEntry {
  partId: string;
  fileName: string;
  description: string;
}

/** Categories to include — covers the most useful part types. */
const INCLUDED_CATEGORIES = [
  'Brick',
  'Plate',
  'Tile',
  'Slope',
  'Round',
  'Door',
  'Window',
  'Arch',
  'Wedge',
  'Technic',
  'Minifig',
  'Flag',
];

/** Module-level cache for the parts context string. */
let cachedContext: string | null = null;

/**
 * Parses a category from a part description.
 * Uses the first word or known compound patterns.
 */
function parseCategory(description: string): string {
  const desc = description.trim();

  // Check compound category names first
  if (desc.startsWith('Slope Brick')) return 'Slope';
  if (desc.startsWith('Round Brick') || desc.startsWith('Round Plate')) return 'Round';
  if (desc.startsWith('Minifig')) return 'Minifig';

  // First word is typically the category
  const firstWord = desc.split(/\s+/)[0];
  return firstWord;
}

/**
 * Returns a condensed parts catalog string for inclusion in the AI system prompt.
 * Groups parts by category with one line per category listing partId(description) pairs.
 * Results are cached after first call.
 */
export async function getPartsContext(): Promise<string> {
  if (cachedContext) return cachedContext;

  const manifestPath = join(process.cwd(), 'public', 'ldraw', 'parts-manifest.json');
  const raw = await readFile(manifestPath, 'utf-8');
  const manifest: ManifestEntry[] = JSON.parse(raw);

  // Group parts by category
  const groups = new Map<string, { partId: string; description: string }[]>();

  for (const entry of manifest) {
    const category = parseCategory(entry.description);

    // Only include parts in our target categories
    if (!INCLUDED_CATEGORIES.includes(category)) continue;

    if (!groups.has(category)) {
      groups.set(category, []);
    }
    groups.get(category)!.push({
      partId: entry.partId,
      description: entry.description,
    });
  }

  // Build condensed output: one line per category
  const lines: string[] = ['Available Parts by Category:', ''];

  for (const category of INCLUDED_CATEGORIES) {
    const parts = groups.get(category);
    if (!parts || parts.length === 0) continue;

    const partsList = parts
      .map((p) => `${p.partId}(${p.description})`)
      .join(', ');

    lines.push(`[${category}] ${partsList}`);
  }

  cachedContext = lines.join('\n');
  return cachedContext;
}
