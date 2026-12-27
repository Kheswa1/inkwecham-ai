import { NextResponse } from 'next/server';
import { getVideoTask } from '@/lib/runway';

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  // Polling can disclose provider job data; keep disabled until task ownership
  // and authenticated authorization are implemented.
  if (process.env.AVIDO_GENERATION_ENABLED !== 'true') {
    return NextResponse.json(
      { error: 'TASK_LOOKUP_DISABLED', message: 'AVIDO task lookup is disabled pending owner authorization.' },
      { status: 503 }
    );
  }

  try {
    const task = await getVideoTask(params.id);
    return NextResponse.json(task);
  } catch (error) {
    console.error('AVIDO task lookup error:', error instanceof Error ? error.name : 'UnknownError');
    return NextResponse.json({ error: 'TASK_LOOKUP_FAILED' }, { status: 503 });
  }
}
