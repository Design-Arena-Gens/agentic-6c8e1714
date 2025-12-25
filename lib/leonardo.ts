import axios from 'axios';

export interface LeonardoImage {
  url: string;
  id: string;
}

export class ImageGenerator {
  private apiKey: string;
  private baseUrl = 'https://cloud.leonardo.ai/api/rest/v1';

  constructor() {
    this.apiKey = process.env.LEONARDO_API_KEY || '';
  }

  async generateImages(prompts: string[]): Promise<LeonardoImage[]> {
    try {
      const allImages: LeonardoImage[] = [];

      for (const prompt of prompts) {
        const images = await this.generateSingleImage(prompt);
        allImages.push(...images);
      }

      return allImages;
    } catch (error) {
      console.error('Error generating images:', error);
      throw error;
    }
  }

  private async generateSingleImage(prompt: string): Promise<LeonardoImage[]> {
    try {
      const enhancedPrompt = `${prompt}. Cinematic, professional financial imagery, stock charts, luxurious business settings. Vertical format 1080x1920. High quality, photorealistic.`;

      const generationResponse = await axios.post(
        `${this.baseUrl}/generations`,
        {
          prompt: enhancedPrompt,
          num_images: 1,
          width: 1080,
          height: 1920,
          modelId: 'b24e16ff-06e3-43eb-8d33-4416c2d75876', // Leonardo Phoenix model
          alchemy: true,
          photoReal: true,
          photoRealVersion: 'v2',
          presetStyle: 'CINEMATIC',
        },
        {
          headers: {
            authorization: `Bearer ${this.apiKey}`,
            'content-type': 'application/json',
          },
        }
      );

      const generationId = generationResponse.data.sdGenerationJob.generationId;

      await new Promise((resolve) => setTimeout(resolve, 20000));

      const resultResponse = await axios.get(
        `${this.baseUrl}/generations/${generationId}`,
        {
          headers: {
            authorization: `Bearer ${this.apiKey}`,
          },
        }
      );

      const images = resultResponse.data.generations_by_pk?.generated_images || [];
      return images.map((img: any) => ({
        url: img.url,
        id: img.id,
      }));
    } catch (error: any) {
      console.error('Error in single image generation:', error.response?.data || error.message);
      throw error;
    }
  }

  async downloadImage(url: string, outputPath: string): Promise<void> {
    try {
      const response = await axios.get(url, {
        responseType: 'arraybuffer',
      });

      const fs = require('fs');
      const path = require('path');

      const outputDir = path.dirname(outputPath);
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      fs.writeFileSync(outputPath, response.data);
    } catch (error) {
      console.error('Error downloading image:', error);
      throw error;
    }
  }
}
