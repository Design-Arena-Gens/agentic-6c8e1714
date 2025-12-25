import { NextResponse } from 'next/server';
import { YouTubeShortsAgent } from '@/lib/agent';

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get('authorization');
    const cronSecret = process.env.CRON_SECRET || 'your-secret-key';

    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('[CRON] Starting YouTube Shorts automation...');
    const agent = new YouTubeShortsAgent();
    const result = await agent.run();

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: 'Video created and uploaded successfully',
        youtubeUrl: result.youtubeUrl,
        videoUrl: result.videoUrl,
      });
    } else {
      return NextResponse.json(
        {
          success: false,
          error: result.error,
        },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error('[CRON] Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    );
  }
}

export const dynamic = 'force-dynamic';
export const maxDuration = 300;
