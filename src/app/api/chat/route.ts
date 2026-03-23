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
          console.log(`[chat/route] Dataset match: "${match.caption}" (similarity: ${match.similarity.toFixed(3)}, category: ${match.category})`);

          // Direct conversion — preserves exact brick structure from dataset
          const model = brickGptToModel(match.bricks, DEFAULT_COLOR, match.category);
          const voxelGrid = brickGptToVoxels(match.bricks);
          console.log(`[chat/route] Converted ${match.brick_count} BrickGPT bricks → ${model.parts.length} LDraw parts (direct)`);

          const brickValidation = validateModel(model);

          const description = `Here's your **${match.category}** — ${model.parts.length} parts. Matched: "${match.caption}" (${(match.similarity * 100).toFixed(0)}% match)`;

          return Response.json({
            text: description,
            model,
            voxelGrid,
            validation: brickValidation,
          });
        }
      } catch (err) {
        // Dataset search failed — fall through to LLM Designer
        console.warn('[chat/route] Dataset search failed, falling back to LLM:', err instanceof Error ? err.message : err);
      }
    }

    // === Stage 1: Designer produces a Blueprint ===
    console.log('[chat/route] Stage 1: Running Designer...');
    const blueprint = await runDesigner(messages, voxelContext);
    console.log(`[chat/route] Blueprint: "${blueprint.modelName}" — ${blueprint.regions.length} regions, ~${blueprint.estimatedCellCount} cells expected`);
    for (const r of blueprint.regions) {
      console.log(`  region "${r.label}" (${r.shape}): X[${r.xRange}] Z[${r.zRange}] Y[${r.yRange}] color=${r.color}`);
    }

    // === Stage 2: Deterministic Blueprint → Templates ===
    const rawOutput = sculptBlueprint(blueprint);

    // Expand templates into flat cell grid
    let voxelGrid = expandTemplates(rawOutput);
    console.log(`[chat/route] Expanded: ${voxelGrid.cells.length} cells`);

    // Voxel-level structural validation + auto-fix
    let voxelValidation = validateVoxelGrid(voxelGrid);
    voxelGrid = voxelValidation.fixedGrid;

    if (voxelValidation.removedCount > 0) {
      console.log(`[chat/route] Voxel validation auto-fixed: removed ${voxelValidation.removedCount} cells`);
    }

    // === Stage 3: Critic reviews the grid ===
    const gridStats = computeGridStats(voxelGrid, blueprint);
    console.log(`[chat/route] Stage 3: Running Critic...`);
    const feedback = await runCritic(blueprint, gridStats);
    console.log(`[chat/route] Critic: score=${feedback.overallScore}, approved=${feedback.approved}`);

    if (!feedback.approved) {
      // Critic rejected — log but continue (deterministic sculptor can't retry differently)
      console.log(`[chat/route] Critic feedback: "${feedback.summary}"`);
      for (const issue of feedback.issues) {
        console.log(`  [${issue.severity}] ${issue.category}: ${issue.description}`);
      }
    }

    // === Stage 4: Deterministic brick placement ===
    let model = voxelToBricks(voxelGrid);
    let brickValidation = validateModel(model);

    if (!brickValidation.valid) {
      console.warn('[chat/route] Brick validation issues:', {
        collisions: brickValidation.collisions.valid ? 'ok' : `${brickValidation.collisions.collisions.length} collisions`,
        connectivity: brickValidation.connectivity.valid ? 'ok' : `${brickValidation.connectivity.floatingParts.length} floating`,
        stability: brickValidation.stability.valid ? 'ok' : 'unstable',
      });
    }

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
    console.error('[chat/route] Error:', err);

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
