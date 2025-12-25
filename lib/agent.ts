import path from 'path';
import { GoogleSheetsService } from './googleSheets';
import { ScriptGenerator } from './openai';
import { VoiceoverGenerator } from './elevenlabs';
import { ImageGenerator } from './leonardo';
import { StockFootageService } from './pexels';
import { VideoEditor } from './videoEditor';
import { YouTubeUploader } from './youtube';

export interface AgentResult {
  success: boolean;
  videoUrl?: string;
  youtubeUrl?: string;
  error?: string;
}

export class YouTubeShortsAgent {
  private sheets: GoogleSheetsService;
  private scriptGen: ScriptGenerator;
  private voiceGen: VoiceoverGenerator;
  private imageGen: ImageGenerator;
  private stockFootage: StockFootageService;
  private videoEditor: VideoEditor;
  private youtubeUploader: YouTubeUploader;
  private workDir: string;

  constructor(workDir = '/tmp/youtube-shorts') {
    this.sheets = new GoogleSheetsService();
    this.scriptGen = new ScriptGenerator();
    this.voiceGen = new VoiceoverGenerator();
    this.imageGen = new ImageGenerator();
    this.stockFootage = new StockFootageService();
    this.videoEditor = new VideoEditor();
    this.youtubeUploader = new YouTubeUploader();
    this.workDir = workDir;
  }

  async run(): Promise<AgentResult> {
    try {
      console.log('[Agent] Starting YouTube Shorts creation workflow...');

      const videoIdea = await this.sheets.getNextTopic();
      if (!videoIdea) {
        console.log('[Agent] No pending topics found in Google Sheet');
        return { success: false, error: 'No pending topics' };
      }

      console.log(`[Agent] Processing topic: ${videoIdea.topic}`);
      await this.sheets.markAsProcessing(videoIdea.rowIndex);

      const jobId = Date.now().toString();
      const jobDir = path.join(this.workDir, jobId);

      console.log('[Agent] Step 1: Generating script with OpenAI...');
      const script = await this.scriptGen.generateScript(videoIdea.topic);
      await this.sheets.updateRow(videoIdea.rowIndex, { script });
      console.log('[Agent] Script generated successfully');

      console.log('[Agent] Step 2: Generating voiceover with ElevenLabs...');
      const audioPath = path.join(jobDir, 'voiceover.mp3');
      await this.voiceGen.generateVoiceover(script, audioPath);
      await this.sheets.updateRow(videoIdea.rowIndex, { audioUrl: audioPath });
      console.log('[Agent] Voiceover generated successfully');

      console.log('[Agent] Step 3: Generating image prompts and creating images...');
      const imagePrompts = await this.scriptGen.generateImagePrompts(script);
      const leonardoImages = await this.imageGen.generateImages(imagePrompts);

      const imagePaths: string[] = [];
      for (let i = 0; i < leonardoImages.length; i++) {
        const imgPath = path.join(jobDir, `image_${i}.jpg`);
        await this.imageGen.downloadImage(leonardoImages[i].url, imgPath);
        imagePaths.push(imgPath);
      }

      const imageUrls = leonardoImages.map(img => img.url);
      await this.sheets.updateRow(videoIdea.rowIndex, { imageUrls });
      console.log(`[Agent] Generated ${imagePaths.length} images successfully`);

      console.log('[Agent] Step 4: Searching and downloading stock footage from Pexels...');
      const keywords = await this.scriptGen.extractKeywords(script);
      const pexelsVideos = await this.stockFootage.searchVideos(keywords);

      const videoPaths: string[] = [];
      for (let i = 0; i < pexelsVideos.length; i++) {
        const vidPath = path.join(jobDir, `stock_${i}.mp4`);
        await this.stockFootage.downloadVideo(pexelsVideos[i].downloadUrl, vidPath);
        videoPaths.push(vidPath);
      }

      const videoUrls = pexelsVideos.map(v => v.url);
      await this.sheets.updateRow(videoIdea.rowIndex, { videoUrls });
      console.log(`[Agent] Downloaded ${videoPaths.length} stock videos successfully`);

      console.log('[Agent] Step 5: Editing final video with FFmpeg...');
      const finalVideoPath = path.join(jobDir, 'final_short.mp4');
      await this.videoEditor.createShort({
        audioPath,
        imagePaths,
        videoPaths,
        outputPath: finalVideoPath,
      });
      await this.sheets.updateRow(videoIdea.rowIndex, { finalVideoUrl: finalVideoPath });
      console.log('[Agent] Final video created successfully');

      console.log('[Agent] Step 6: Uploading to YouTube...');
      const youtubeUrl = await this.youtubeUploader.uploadVideo({
        videoPath: finalVideoPath,
        title: `${videoIdea.topic} | Stock Market Insights`,
        description: `${script}\n\n#Shorts #StockMarket #Investing #Trading`,
        tags: ['shorts', 'stock market', 'investing', 'trading', 'finance'],
      });
      await this.sheets.updateRow(videoIdea.rowIndex, { youtubeUrl });
      console.log(`[Agent] Video uploaded to YouTube: ${youtubeUrl}`);

      await this.sheets.markAsCompleted(videoIdea.rowIndex);
      console.log('[Agent] Workflow completed successfully!');

      return {
        success: true,
        videoUrl: finalVideoPath,
        youtubeUrl,
      };
    } catch (error: any) {
      console.error('[Agent] Error in workflow:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }
}
