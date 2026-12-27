import { NextResponse } from 'next/server';
import { createVideo } from '@/lib/runway';

export async function POST(request: Request) {
  // Fail closed: no provider generation until authentication, spend limits,
  // and explicit owner approval are implemented and configured.
  if (process.env.AVIDO_GENERATION_ENABLED !== 'true') {
    return NextResponse.json(
      { error: 'GENERATION_DISABLED', message: 'AVIDO generation is disabled pending owner authorization and spend controls.' },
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
    if (!prompt || prompt.length > 4000) {
      return NextResponse.json({ error: 'PROMPT_REQUIRED_OR_TOO_LONG' }, { status: 400 });
    }

    const task = await createVideo({
      prompt,
      imageUrl: typeof input.imageUrl === 'string' && input.imageUrl.trim() ? input.imageUrl.trim() : undefined,
      model: typeof input.model === 'string' ? input.model : 'gen4.5',
      ratio: typeof input.ratio === 'string' ? input.ratio : '1280:720',
      duration: Number(input.duration) === 10 ? 10 : 5,
    });

    return NextResponse.json(task);
  } catch (error) {
    console.error('Generation error:', error instanceof Error ? error.name : 'UnknownError');
    return NextResponse.json({ error: 'GENERATION_FAILED' }, { status: 500 });
  }
}
