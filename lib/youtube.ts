import { google } from 'googleapis';
import fs from 'fs';

export interface YouTubeUploadOptions {
  videoPath: string;
  title: string;
  description: string;
  tags: string[];
}

export class YouTubeUploader {
  private youtube;
  private oauth2Client;

  constructor() {
    this.oauth2Client = new google.auth.OAuth2(
      process.env.YOUTUBE_CLIENT_ID,
      process.env.YOUTUBE_CLIENT_SECRET,
      'http://localhost'
    );

    this.oauth2Client.setCredentials({
      refresh_token: process.env.YOUTUBE_REFRESH_TOKEN,
    });

    this.youtube = google.youtube({
      version: 'v3',
      auth: this.oauth2Client,
    });
  }

  async uploadVideo(options: YouTubeUploadOptions): Promise<string> {
    try {
      const response = await this.youtube.videos.insert({
        part: ['snippet', 'status'],
        requestBody: {
          snippet: {
            title: options.title,
            description: options.description,
            tags: options.tags,
            categoryId: '28', // Science & Technology
          },
          status: {
            privacyStatus: 'public',
            selfDeclaredMadeForKids: false,
          },
        },
        media: {
          body: fs.createReadStream(options.videoPath),
        },
      });

      const videoId = response.data.id;
      return `https://www.youtube.com/shorts/${videoId}`;
    } catch (error: any) {
      console.error('Error uploading to YouTube:', error.response?.data || error.message);
      throw error;
    }
  }

  async getUploadStatus(videoId: string) {
    try {
      const response = await this.youtube.videos.list({
        part: ['status', 'processingDetails'],
        id: [videoId],
      });

      return response.data.items?.[0];
    } catch (error) {
      console.error('Error checking upload status:', error);
      throw error;
    }
  }
}
