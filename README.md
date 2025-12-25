# AI YouTube Shorts Agent

Fully automated YouTube Shorts creation system using free AI tools with zero watermarks.

## Features

- **Automated Script Generation**: OpenAI GPT-4 creates engaging 45-second scripts
- **Professional Voiceovers**: ElevenLabs generates natural-sounding narration
- **AI-Generated Visuals**: Leonardo.ai creates cinematic images
- **Stock Footage**: Pexels provides free HD B-roll clips
- **Video Editing**: FFmpeg assembles professional YouTube Shorts
- **Auto-Upload**: Direct upload to YouTube with metadata
- **Scheduled Execution**: Daily automation via Vercel Cron Jobs

## Setup Instructions

### Prerequisites

- Node.js 18+
- Vercel account
- API keys for: OpenAI, ElevenLabs, Leonardo.ai, Pexels, Google Sheets API, YouTube Data API

### Google Sheets Setup

Create a Google Sheet named "YouTube_Shorts_Ideas" with columns: Topic | Script | Audio URL | Image URLs | Video URLs | Final Video | YouTube URL | Status

### Environment Variables

Copy `.env.example` to `.env.local` and configure all API keys.

### Deploy to Vercel

```bash
npm install
vercel deploy --prod
```

Add environment variables in Vercel dashboard. The cron job runs daily at 2 PM UTC automatically.

## License

MIT
