import { generateObject } from 'ai';
import { anthropic } from '@ai-sdk/anthropic';
import { BrickForgeModelSchema } from '@/lib/ai/schema';
import { buildSystemPrompt } from '@/lib/ai/prompts';
import { getPartsContext } from '@/lib/ai/parts-context';
import { validateModel } from '@/lib/validation/validator';
import type { BrickForgeModel } from '@/types/ldraw';

export async function POST(req: Request) {
  try {
    const { messages, currentModel } = await req.json();

    const partsContext = await getPartsContext();
    const systemPrompt = buildSystemPrompt(partsContext, currentModel);

    // Generate structured model output directly
    const result = await generateObject({
      model: anthropic('claude-3-5-haiku-20241022'),
      system: systemPrompt,
      messages,
      schema: BrickForgeModelSchema,
    });

    let model = result.object as BrickForgeModel;

    // Validate the model and auto-fix with retry loop (max 2 retries)
    let validation = validateModel(model);
    let retries = 0;

    while (!validation.valid && retries < 2) {
      const fixMessages = [
        ...messages,
        { role: 'assistant' as const, content: JSON.stringify(model) },
        {
          role: 'user' as const,
          content: `The model has structural issues. Please fix them and return a valid BrickForgeModel:\n${JSON.stringify(validation, null, 2)}`,
        },
      ];

      const fixResult = await generateObject({
        model: anthropic('claude-3-5-haiku-20241022'),
        system: buildSystemPrompt(partsContext, model),
        messages: fixMessages,
        schema: BrickForgeModelSchema,
      });

      model = fixResult.object as BrickForgeModel;
      validation = validateModel(model);
      retries++;
    }

    if (!validation.valid) {
      console.warn('[chat/route] Model still has issues after retries:', validation);
    }

    // Build a friendly description for the chat
    const uniqueColors = new Set(model.parts.map((p) => p.color)).size;
    const validLabel = validation.valid ? '' : ' (some structural issues remain)';
    const retryLabel = retries > 0 ? ` Auto-fixed ${retries} structural issue${retries > 1 ? 's' : ''}.` : '';
    const description = `Here's your **${model.name}** — ${model.parts.length} parts in ${uniqueColors} color${uniqueColors !== 1 ? 's' : ''}.${retryLabel}${validLabel}`;

    return Response.json({
      text: description,
      model,
      validation,
    });
  } catch (err) {
    console.error('[chat/route] Error:', err);

    // Extract meaningful error message for the client
    let message = 'Unknown error';
    if (err instanceof Error) {
      message = err.message;
      // Surface Anthropic API errors (credit balance, auth, rate limit)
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
