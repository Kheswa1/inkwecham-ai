import { NextResponse } from 'next/server';
import { getVideoTask } from '@/lib/runway';

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  if (process.env.AVIDO_GENERATION_ENABLED !== 'true') {
    return NextResponse.json(
      { error: 'GENERATION_DISABLED', message: 'AVIDO task access is disabled pending owner authorization and spend controls.' },
      { status: 503 }
    );
  }

  try {
    const task = await getVideoTask(params.id);
    return NextResponse.json(task);
  } catch (error) {
    console.error('Polling error:', error instanceof Error ? error.name : 'UnknownError');
    return NextResponse.json({ error: 'TASK_LOOKUP_FAILED' }, { status: 500 });
  }
}
