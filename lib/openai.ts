import OpenAI from 'openai';

export class ScriptGenerator {
  private openai: OpenAI;

  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  async generateScript(topic: string): Promise<string> {
    try {
      const prompt = `Write a compelling 45-second YouTube Shorts script about ${topic}. Include a 3-second hook that starts with an attention word like Shocking, Insider, or Game-Changing. Add 2-3 data points. End with a strong CTA asking viewers to comment their opinion. Format it with line breaks for each scene. Target audience: traders and investors aged 25-40.`;

      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are an expert YouTube Shorts scriptwriter specializing in stock market and finance content. Create engaging, data-driven scripts that hook viewers immediately.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.8,
        max_tokens: 500,
      });

      const script = response.choices[0]?.message?.content || '';
      return script.trim();
    } catch (error) {
      console.error('Error generating script:', error);
      throw error;
    }
  }

  async generateImagePrompts(script: string): Promise<string[]> {
    try {
      const prompt = `Based on this YouTube Shorts script about stock market/finance, generate 4-5 detailed image prompts for creating cinematic images. Each prompt should describe a specific scene that visualizes key points in the script. Use professional financial imagery, stock charts, and luxurious business settings. Make prompts suitable for Leonardo.ai image generation.

Script:
${script}

Return ONLY a JSON array of strings, each being a detailed image prompt. Format: ["prompt1", "prompt2", "prompt3", "prompt4", "prompt5"]`;

      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 800,
      });

      const content = response.choices[0]?.message?.content || '[]';
      const prompts = JSON.parse(content);
      return prompts;
    } catch (error) {
      console.error('Error generating image prompts:', error);
      throw error;
    }
  }

  async extractKeywords(script: string): Promise<string[]> {
    try {
      const prompt = `Extract 3-5 key search terms from this stock market script for finding relevant stock footage on Pexels. Return ONLY a JSON array of strings.

Script:
${script}

Return format: ["stock trading", "business meeting", "charts"]`;

      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.5,
        max_tokens: 200,
      });

      const content = response.choices[0]?.message?.content || '[]';
      const keywords = JSON.parse(content);
      return keywords;
    } catch (error) {
      console.error('Error extracting keywords:', error);
      throw error;
    }
  }
}
