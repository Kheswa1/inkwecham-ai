import { NextResponse } from 'next/server';
import { createVideo } from '@/lib/runway';

const allowedRatios = new Set(['1280:720', '720:1280', '960:960']);

export async function POST(request: Request) {
  // Fail closed: provider generation remains disabled until authentication,
  // spend limits, audit controls, and explicit owner approval are implemented.
  if (process.env.AVIDO_GENERATION_ENABLED !== 'true') {
    return NextResponse.json(
      {
        error: 'GENERATION_DISABLED',
        message: 'AVIDO generation is disabled pending owner authorization and spend controls.',
      },
      { status: 503 }
    );
  }

  try {
    const raw = await request.text();
    if (raw.length > 16000) {
      return NextResponse.json({ error: 'REQUEST_TOO_LARGE' }, { status: 413 });
    }

    let body: unknown;
    try {
      body = JSON.parse(raw);
    } catch {
      return NextResponse.json({ error: 'INVALID_JSON' }, { status: 400 });
    }

    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
      return NextResponse.json({ error: 'INVALID_REQUEST' }, { status: 400 });
    }

    const input = body as Record<string, unknown>;
    const prompt = typeof input.prompt === 'string' ? input.prompt.trim() : '';
    if (!prompt) {
      return NextResponse.json({ error: 'A video prompt is required.' }, { status: 400 });
    }
    if (prompt.length > 1800) {
      return NextResponse.json({ error: 'Keep the prompt under 1,800 characters.' }, { status: 400 });
    }

    const imageUrl = typeof input.imageUrl === 'string' ? input.imageUrl.trim() : '';
    if (imageUrl) {
      try {
        const parsed = new URL(imageUrl);
        if (!['https:', 'http:'].includes(parsed.protocol)) throw new Error('Invalid protocol');
      } catch {
        return NextResponse.json(
          { error: 'The reference image must be a valid HTTP or HTTPS URL.' },
          { status: 400 }
        );
      }
    }

    const duration = Number(input.duration) === 10 ? 10 : 5;
    const ratio =
      typeof input.ratio === 'string' && allowedRatios.has(input.ratio)
        ? input.ratio
        : '1280:720';

    const task = await createVideo({
      prompt,
      imageUrl: imageUrl || undefined,
      model: 'gen4.5',
      ratio,
      duration,
    });

    return NextResponse.json(task);
  } catch (error) {
    console.error('AVIDO generation error:', error instanceof Error ? error.name : 'UnknownError');
    return NextResponse.json({ error: 'GENERATION_FAILED' }, { status: 503 });
  }
}
