import { generateObject } from 'ai';
import { anthropic } from '@ai-sdk/anthropic';
import { runDesigner } from '@/lib/ai/agents/designer';
import { sculptBlueprint } from '@/lib/ai/agents/sculptor';
import { runCritic, computeGridStats } from '@/lib/ai/agents/critic';
import { VoxelGridSchema } from '@/lib/ai/voxel-schema';
import { buildVoxelFixInstructions } from '@/lib/ai/voxel-prompts';
import { expandTemplates } from '@/lib/ai/voxel-templates';
import { validateVoxelGrid } from '@/lib/ai/voxel-validation';
import { voxelToBricks } from '@/lib/ai/voxel-to-bricks';
import { bricksToVoxels } from '@/lib/ai/bricks-to-voxels';
import { findBestMatch } from '@/lib/ai/agents/blueprint-search';
import { brickGptToModel, brickGptToVoxels } from '@/lib/ai/agents/brick-converter';
import { validateModel, type ValidationResult } from '@/lib/validation/validator';
import type { BrickForgeModel } from '@/types/ldraw';
import type { VoxelGrid, VoxelCell, VoxelGridWithTemplates } from '@/types/voxel';

const DEFAULT_COLOR = 4; // Red

export async function POST(req: Request) {
  try {
    const { messages, currentModel, currentVoxelGrid } = await req.json();

    // If we have a model but no voxel grid (backward compat), reverse-convert
    let voxelContext: VoxelGrid | undefined = currentVoxelGrid;
    if (!voxelContext && currentModel) {
      voxelContext = bricksToVoxels(currentModel);
    }

    // === Stage 0: Dataset search (StableText2Brick) ===
    const lastUserMsg = [...messages].reverse().find((m: any) => m.role === 'user');
    const userText = typeof lastUserMsg?.content === 'string'
      ? lastUserMsg.content
      : Array.isArray(lastUserMsg?.content)
        ? lastUserMsg.content.map((c: any) => c.text ?? '').join(' ')
        : '';

    if (userText) {
      try {
        const match = await findBestMatch(userText);
        if (match) {
          const model = brickGptToModel(match.bricks, DEFAULT_COLOR, match.category);
          const voxelGrid = brickGptToVoxels(match.bricks);
          const brickValidation = validateModel(model);

          const description = `Here's your **${match.category}** — ${model.parts.length} parts. Matched: "${match.caption}" (${(match.similarity * 100).toFixed(0)}% match)`;

          return Response.json({
            text: description,
            model,
            voxelGrid,
            validation: brickValidation,
          });
        }
      } catch {
        // Dataset search failed — fall through to LLM Designer
      }
    }

    // === Stage 1: Designer produces a Blueprint ===
    const blueprint = await runDesigner(messages, voxelContext);

    // === Stage 2: Deterministic Blueprint → Templates ===
    const rawOutput = sculptBlueprint(blueprint);

    // Expand templates into flat cell grid
    let voxelGrid = expandTemplates(rawOutput);

    // Voxel-level structural validation + auto-fix
    let voxelValidation = validateVoxelGrid(voxelGrid);
    voxelGrid = voxelValidation.fixedGrid;

    // === Stage 3: Critic reviews the grid ===
    const gridStats = computeGridStats(voxelGrid, blueprint);
    const feedback = await runCritic(blueprint, gridStats);

    // === Stage 4: Deterministic brick placement ===
    let model = voxelToBricks(voxelGrid);
    let brickValidation = validateModel(model);

    // Build a friendly description
    const uniqueColors = new Set(model.parts.map((p) => p.color)).size;
    const validLabel = brickValidation.valid ? '' : ' (some structural issues remain)';
    const scoreLabel = feedback.approved ? '' : ` Critic score: ${feedback.overallScore}/10.`;
    const cellCount = voxelGrid.cells.length;
    const description = `Here's your **${model.name}** — ${model.parts.length} parts from ${cellCount} voxels in ${uniqueColors} color${uniqueColors !== 1 ? 's' : ''}.${scoreLabel}${validLabel}`;

    return Response.json({
      text: description,
      model,
      voxelGrid,
      validation: brickValidation,
    });
  } catch (err) {
    let message = 'Unknown error';
    if (err instanceof Error) {
      message = err.message;
      const cause = (err as { responseBody?: string }).responseBody;
      if (cause) {
        try {
          const parsed = JSON.parse(cause);
          if (parsed?.error?.message) message = parsed.error.message;
        } catch { /* use original message */ }
      }
    }

    return Response.json(
      { error: message },
      { status: 500 },
    );
  }
}

/**
 * Translate brick-level validation failures into issue descriptions.
 */
function buildBrickIssueList(
  model: BrickForgeModel,
  validation: ValidationResult,
): string[] {
  const issues: string[] = [];

  if (!validation.collisions.valid) {
    issues.push(
      `${validation.collisions.collisions.length} brick collision(s) detected.`,
    );
  }

  if (!validation.connectivity.valid) {
    issues.push(
      `${validation.connectivity.floatingParts.length} floating/disconnected part(s).`,
    );
  }

  if (!validation.stability.valid) {
    issues.push('The model is unstable.');
  }

  return issues;
}
