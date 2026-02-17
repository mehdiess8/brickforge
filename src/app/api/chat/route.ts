import { streamText, generateObject, Output } from 'ai';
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

    // Stream the initial AI response with structured model output
    const result = streamText({
      model: anthropic('claude-sonnet-4-5-20250414'),
      system: systemPrompt,
      messages,
      output: Output.object({ schema: BrickForgeModelSchema }),
    });

    // Consume the stream and extract text + structured output
    const [fullText, parsedOutput] = await Promise.all([
      result.text,
      result.output,
    ]);

    let model: BrickForgeModel | null = null;

    if (parsedOutput) {
      model = parsedOutput as BrickForgeModel;
    } else {
      // Fallback: try to parse the text response as JSON
      try {
        const parsed = JSON.parse(fullText);
        const validated = BrickForgeModelSchema.parse(parsed);
        model = validated as BrickForgeModel;
      } catch {
        // Could not extract model from response
      }
    }

    if (!model) {
      return Response.json(
        {
          text: fullText,
          model: null,
          validation: null,
        },
        { status: 200 },
      );
    }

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
        model: anthropic('claude-sonnet-4-5-20250414'),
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

    return Response.json({
      text: fullText,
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
