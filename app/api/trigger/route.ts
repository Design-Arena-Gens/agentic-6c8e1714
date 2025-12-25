import { NextResponse } from 'next/server';
import { YouTubeShortsAgent } from '@/lib/agent';

export async function POST(request: Request) {
  try {
    console.log('[TRIGGER] Manual trigger initiated...');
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
    console.error('[TRIGGER] Error:', error);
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
