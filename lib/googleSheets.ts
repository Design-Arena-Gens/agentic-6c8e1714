import { google } from 'googleapis';

export interface VideoIdea {
  topic: string;
  script?: string;
  audioUrl?: string;
  imageUrls?: string[];
  videoUrls?: string[];
  finalVideoUrl?: string;
  youtubeUrl?: string;
  status?: string;
  rowIndex: number;
}

export class GoogleSheetsService {
  private sheets;
  private auth;

  constructor() {
    try {
      const credentials = JSON.parse(process.env.GOOGLE_SHEETS_CREDENTIALS || '{}');
      this.auth = new google.auth.GoogleAuth({
        credentials,
        scopes: ['https://www.googleapis.com/auth/spreadsheets'],
      });
      this.sheets = google.sheets({ version: 'v4', auth: this.auth });
    } catch (error) {
      console.error('Failed to initialize Google Sheets:', error);
      throw error;
    }
  }

  async getNextTopic(): Promise<VideoIdea | null> {
    try {
      const spreadsheetId = process.env.GOOGLE_SHEET_ID;
      const response = await this.sheets.spreadsheets.values.get({
        spreadsheetId,
        range: 'YouTube_Shorts_Ideas!A:H',
      });

      const rows = response.data.values || [];

      for (let i = 1; i < rows.length; i++) {
        const row = rows[i];
        const status = row[7] || '';

        if (status !== 'completed' && status !== 'processing') {
          return {
            topic: row[0] || '',
            script: row[1] || undefined,
            audioUrl: row[2] || undefined,
            imageUrls: row[3] ? row[3].split(',') : undefined,
            videoUrls: row[4] ? row[4].split(',') : undefined,
            finalVideoUrl: row[5] || undefined,
            youtubeUrl: row[6] || undefined,
            status: status,
            rowIndex: i + 1,
          };
        }
      }

      return null;
    } catch (error) {
      console.error('Error reading from Google Sheets:', error);
      throw error;
    }
  }

  async updateRow(rowIndex: number, data: Partial<VideoIdea>): Promise<void> {
    try {
      const spreadsheetId = process.env.GOOGLE_SHEET_ID;
      const updates: any[] = [];

      if (data.script !== undefined) {
        updates.push({
          range: `YouTube_Shorts_Ideas!B${rowIndex}`,
          values: [[data.script]],
        });
      }

      if (data.audioUrl !== undefined) {
        updates.push({
          range: `YouTube_Shorts_Ideas!C${rowIndex}`,
          values: [[data.audioUrl]],
        });
      }

      if (data.imageUrls !== undefined) {
        updates.push({
          range: `YouTube_Shorts_Ideas!D${rowIndex}`,
          values: [[data.imageUrls.join(',')]],
        });
      }

      if (data.videoUrls !== undefined) {
        updates.push({
          range: `YouTube_Shorts_Ideas!E${rowIndex}`,
          values: [[data.videoUrls.join(',')]],
        });
      }

      if (data.finalVideoUrl !== undefined) {
        updates.push({
          range: `YouTube_Shorts_Ideas!F${rowIndex}`,
          values: [[data.finalVideoUrl]],
        });
      }

      if (data.youtubeUrl !== undefined) {
        updates.push({
          range: `YouTube_Shorts_Ideas!G${rowIndex}`,
          values: [[data.youtubeUrl]],
        });
      }

      if (data.status !== undefined) {
        updates.push({
          range: `YouTube_Shorts_Ideas!H${rowIndex}`,
          values: [[data.status]],
        });
      }

      if (updates.length > 0) {
        await this.sheets.spreadsheets.values.batchUpdate({
          spreadsheetId,
          requestBody: {
            valueInputOption: 'RAW',
            data: updates,
          },
        });
      }
    } catch (error) {
      console.error('Error updating Google Sheets:', error);
      throw error;
    }
  }

  async markAsProcessing(rowIndex: number): Promise<void> {
    await this.updateRow(rowIndex, { status: 'processing' });
  }

  async markAsCompleted(rowIndex: number): Promise<void> {
    await this.updateRow(rowIndex, { status: 'completed' });
  }

  async markAsFailed(rowIndex: number, error: string): Promise<void> {
    await this.updateRow(rowIndex, { status: `failed: ${error}` });
  }
}
