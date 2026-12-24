import { NextResponse } from 'next/server';
import { createVideo } from '@/lib/runway';

const allowedRatios = new Set(['1280:720', '720:1280', '960:960']);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
    if (!prompt) return NextResponse.json({ error: 'A video prompt is required.' }, { status: 400 });
    if (prompt.length > 1800) return NextResponse.json({ error: 'Keep the prompt under 1,800 characters.' }, { status: 400 });

    const imageUrl = typeof body.imageUrl === 'string' ? body.imageUrl.trim() : '';
    if (imageUrl) {
      try {
        const parsed = new URL(imageUrl);
        if (!['https:', 'http:'].includes(parsed.protocol)) throw new Error('Invalid protocol');
      } catch {
        return NextResponse.json({ error: 'The reference image must be a valid HTTP or HTTPS URL.' }, { status: 400 });
      }
    }

    const duration = Number(body.duration) === 10 ? 10 : 5;
    const ratio = typeof body.ratio === 'string' && allowedRatios.has(body.ratio) ? body.ratio : '1280:720';

    const task = await createVideo({
      prompt,
      imageUrl: imageUrl || undefined,
      model: 'gen4.5',
      ratio,
      duration,
    });

    return NextResponse.json(task);
  } catch (error) {
    console.error('AVIDO generation error:', error);
    const message = error instanceof Error ? error.message : 'Generation could not start.';
    return NextResponse.json({ error: message }, { status: 503 });
  }
}
