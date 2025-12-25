import axios from 'axios';

export interface PexelsVideo {
  id: number;
  url: string;
  downloadUrl: string;
  duration: number;
}

export class StockFootageService {
  private apiKey: string;
  private baseUrl = 'https://api.pexels.com';

  constructor() {
    this.apiKey = process.env.PEXELS_API_KEY || '';
  }

  async searchVideos(keywords: string[]): Promise<PexelsVideo[]> {
    try {
      const allVideos: PexelsVideo[] = [];

      for (const keyword of keywords) {
        const videos = await this.searchByKeyword(keyword);
        allVideos.push(...videos.slice(0, 1));
      }

      return allVideos.slice(0, 3);
    } catch (error) {
      console.error('Error searching Pexels videos:', error);
      throw error;
    }
  }

  private async searchByKeyword(keyword: string): Promise<PexelsVideo[]> {
    try {
      const response = await axios.get(`${this.baseUrl}/videos/search`, {
        headers: {
          Authorization: this.apiKey,
        },
        params: {
          query: keyword,
          orientation: 'portrait',
          size: 'medium',
          per_page: 5,
        },
      });

      const videos = response.data.videos || [];
      return videos.map((video: any) => {
        const hdFile = video.video_files.find(
          (file: any) => file.quality === 'hd' && file.width === 1080
        ) || video.video_files[0];

        return {
          id: video.id,
          url: video.url,
          downloadUrl: hdFile.link,
          duration: video.duration,
        };
      });
    } catch (error) {
      console.error(`Error searching for keyword "${keyword}":`, error);
      return [];
    }
  }

  async downloadVideo(url: string, outputPath: string): Promise<void> {
    try {
      const response = await axios.get(url, {
        responseType: 'stream',
        headers: {
          Authorization: this.apiKey,
        },
      });

      const fs = require('fs');
      const path = require('path');

      const outputDir = path.dirname(outputPath);
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      const writer = fs.createWriteStream(outputPath);
      response.data.pipe(writer);

      return new Promise((resolve, reject) => {
        writer.on('finish', resolve);
        writer.on('error', reject);
      });
    } catch (error) {
      console.error('Error downloading video:', error);
      throw error;
    }
  }
}
