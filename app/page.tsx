'use client';

import { useState } from 'react';

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const triggerAgent = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/trigger', {
        method: 'POST',
      });

      const data = await response.json();

      if (data.success) {
        setResult(data);
      } else {
        setError(data.error || 'Unknown error occurred');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 text-white">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
              AI YouTube Shorts Agent
            </h1>
            <p className="text-xl text-gray-300">
              Automated YouTube Shorts creation using AI - Zero watermarks, 100% free tools
            </p>
          </div>

          <div className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-gray-700">
            <div className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">Workflow Overview</h2>
              <div className="space-y-4 text-gray-300">
                <div className="flex items-start">
                  <div className="bg-blue-500 rounded-full w-8 h-8 flex items-center justify-center font-bold mr-4 flex-shrink-0">
                    1
                  </div>
                  <div>
                    <p className="font-semibold">Script Generation</p>
                    <p className="text-sm">OpenAI GPT-4 creates engaging 45-second scripts</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="bg-purple-500 rounded-full w-8 h-8 flex items-center justify-center font-bold mr-4 flex-shrink-0">
                    2
                  </div>
                  <div>
                    <p className="font-semibold">Voiceover Generation</p>
                    <p className="text-sm">ElevenLabs creates professional voice narration</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="bg-pink-500 rounded-full w-8 h-8 flex items-center justify-center font-bold mr-4 flex-shrink-0">
                    3
                  </div>
                  <div>
                    <p className="font-semibold">AI Image Generation</p>
                    <p className="text-sm">Leonardo.ai creates cinematic visuals</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="bg-green-500 rounded-full w-8 h-8 flex items-center justify-center font-bold mr-4 flex-shrink-0">
                    4
                  </div>
                  <div>
                    <p className="font-semibold">Stock Footage</p>
                    <p className="text-sm">Pexels provides free HD B-roll clips</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="bg-yellow-500 rounded-full w-8 h-8 flex items-center justify-center font-bold mr-4 flex-shrink-0">
                    5
                  </div>
                  <div>
                    <p className="font-semibold">Video Editing</p>
                    <p className="text-sm">FFmpeg assembles final YouTube Short</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="bg-red-500 rounded-full w-8 h-8 flex items-center justify-center font-bold mr-4 flex-shrink-0">
                    6
                  </div>
                  <div>
                    <p className="font-semibold">YouTube Upload</p>
                    <p className="text-sm">Automatic upload with optimized metadata</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-700 pt-8">
              <button
                onClick={triggerAgent}
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-bold py-4 px-8 rounded-lg transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Creating YouTube Short...
                  </span>
                ) : (
                  'Trigger AI Agent Now'
                )}
              </button>

              {error && (
                <div className="mt-6 p-4 bg-red-500 bg-opacity-20 border border-red-500 rounded-lg">
                  <p className="text-red-400 font-semibold">Error:</p>
                  <p className="text-red-300">{error}</p>
                </div>
              )}

              {result && (
                <div className="mt-6 p-6 bg-green-500 bg-opacity-20 border border-green-500 rounded-lg">
                  <p className="text-green-400 font-semibold mb-2">Success!</p>
                  {result.youtubeUrl && (
                    <a
                      href={result.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:text-blue-300 underline block mb-2"
                    >
                      View on YouTube: {result.youtubeUrl}
                    </a>
                  )}
                  {result.videoUrl && (
                    <p className="text-gray-300 text-sm">Local video: {result.videoUrl}</p>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="mt-8 bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-gray-700">
            <h2 className="text-2xl font-semibold mb-4">Automated Scheduling</h2>
            <p className="text-gray-300 mb-4">
              The agent automatically runs daily at 2 PM UTC via Vercel Cron Jobs.
            </p>
            <div className="bg-gray-900 rounded-lg p-4 font-mono text-sm text-gray-400">
              <p>Cron Expression: 0 14 * * *</p>
              <p>Endpoint: /api/cron</p>
            </div>
          </div>

          <div className="mt-8 text-center text-gray-400 text-sm">
            <p>Powered by OpenAI, ElevenLabs, Leonardo.ai, Pexels & FFmpeg</p>
            <p className="mt-2">No watermarks • 100% free tools • Fully automated</p>
          </div>
        </div>
      </div>
    </div>
  );
}
