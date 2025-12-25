import ffmpeg from 'fluent-ffmpeg';
import path from 'path';
import fs from 'fs';

export interface VideoAssets {
  audioPath: string;
  imagePaths: string[];
  videoPaths: string[];
  outputPath: string;
}

export class VideoEditor {
  async createShort(assets: VideoAssets): Promise<string> {
    try {
      const tempDir = path.dirname(assets.outputPath);
      if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir, { recursive: true });
      }

      const audioDuration = await this.getAudioDuration(assets.audioPath);
      const durationPerAsset = audioDuration / (assets.imagePaths.length + assets.videoPaths.length);

      const videoSegments: string[] = [];

      for (let i = 0; i < assets.imagePaths.length; i++) {
        const imagePath = assets.imagePaths[i];
        const segmentPath = path.join(tempDir, `image_segment_${i}.mp4`);
        await this.imageToVideo(imagePath, segmentPath, durationPerAsset);
        videoSegments.push(segmentPath);
      }

      for (let i = 0; i < assets.videoPaths.length; i++) {
        const videoPath = assets.videoPaths[i];
        const segmentPath = path.join(tempDir, `video_segment_${i}.mp4`);
        await this.trimVideo(videoPath, segmentPath, durationPerAsset);
        videoSegments.push(segmentPath);
      }

      const concatenatedPath = path.join(tempDir, 'concatenated.mp4');
      await this.concatenateVideos(videoSegments, concatenatedPath);

      await this.addAudio(concatenatedPath, assets.audioPath, assets.outputPath);

      videoSegments.forEach((segment) => {
        if (fs.existsSync(segment)) {
          fs.unlinkSync(segment);
        }
      });
      if (fs.existsSync(concatenatedPath)) {
        fs.unlinkSync(concatenatedPath);
      }

      return assets.outputPath;
    } catch (error) {
      console.error('Error creating video:', error);
      throw error;
    }
  }

  private getAudioDuration(audioPath: string): Promise<number> {
    return new Promise((resolve, reject) => {
      ffmpeg.ffprobe(audioPath, (err, metadata) => {
        if (err) {
          reject(err);
        } else {
          resolve(metadata.format.duration || 45);
        }
      });
    });
  }

  private imageToVideo(imagePath: string, outputPath: string, duration: number): Promise<void> {
    return new Promise((resolve, reject) => {
      ffmpeg()
        .input(imagePath)
        .loop(duration)
        .inputOptions(['-framerate 30'])
        .videoCodec('libx264')
        .outputOptions([
          '-t ' + duration,
          '-pix_fmt yuv420p',
          '-vf scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,zoompan=z=1.05:d=' + (duration * 30) + ':s=1080x1920',
        ])
        .output(outputPath)
        .on('end', () => resolve())
        .on('error', (err) => reject(err))
        .run();
    });
  }

  private trimVideo(videoPath: string, outputPath: string, duration: number): Promise<void> {
    return new Promise((resolve, reject) => {
      ffmpeg()
        .input(videoPath)
        .setStartTime(0)
        .setDuration(duration)
        .videoCodec('libx264')
        .outputOptions([
          '-pix_fmt yuv420p',
          '-vf scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920',
        ])
        .output(outputPath)
        .on('end', () => resolve())
        .on('error', (err) => reject(err))
        .run();
    });
  }

  private concatenateVideos(videoPaths: string[], outputPath: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const listPath = path.join(path.dirname(outputPath), 'filelist.txt');
      const fileList = videoPaths.map((p) => `file '${p}'`).join('\n');
      fs.writeFileSync(listPath, fileList);

      ffmpeg()
        .input(listPath)
        .inputOptions(['-f concat', '-safe 0'])
        .videoCodec('copy')
        .output(outputPath)
        .on('end', () => {
          fs.unlinkSync(listPath);
          resolve();
        })
        .on('error', (err) => {
          if (fs.existsSync(listPath)) {
            fs.unlinkSync(listPath);
          }
          reject(err);
        })
        .run();
    });
  }

  private addAudio(videoPath: string, audioPath: string, outputPath: string): Promise<void> {
    return new Promise((resolve, reject) => {
      ffmpeg()
        .input(videoPath)
        .input(audioPath)
        .videoCodec('copy')
        .audioCodec('aac')
        .outputOptions(['-map 0:v:0', '-map 1:a:0', '-shortest'])
        .output(outputPath)
        .on('end', () => resolve())
        .on('error', (err) => reject(err))
        .run();
    });
  }
}
