import { google, youtube_v3 } from 'googleapis';
import fs from 'fs';
import { Readable } from 'stream';

export interface YouTubeCredentials {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  refreshToken: string;
}

export interface VideoMetadata {
  title: string;
  description: string;
  tags?: string[];
  categoryId?: string;
  privacyStatus: 'public' | 'private' | 'unlisted';
}

export class YouTubeUploader {
  private oauth2Client: any;
  private youtube: youtube_v3.Youtube;

  constructor(credentials: YouTubeCredentials) {
    this.oauth2Client = new google.auth.OAuth2(
      credentials.clientId,
      credentials.clientSecret,
      credentials.redirectUri
    );

    this.oauth2Client.setCredentials({
      refresh_token: credentials.refreshToken,
    });

    this.youtube = google.youtube({
      version: 'v3',
      auth: this.oauth2Client,
    });
  }

  /**
   * Upload a video to YouTube
   * @param videoPath - Path to the video file or Buffer
   * @param metadata - Video metadata
   * @returns Upload response with video ID
   */
  async uploadVideo(
    videoPath: string | Buffer,
    metadata: VideoMetadata
  ): Promise<{ videoId: string; url: string }> {
    try {
      let videoStream: Readable;

      if (Buffer.isBuffer(videoPath)) {
        videoStream = Readable.from(videoPath);
      } else {
        videoStream = fs.createReadStream(videoPath);
      }

      const response = await this.youtube.videos.insert({
        part: ['snippet', 'status'],
        requestBody: {
          snippet: {
            title: metadata.title,
            description: metadata.description,
            tags: metadata.tags || [],
            categoryId: metadata.categoryId || '22', // Default to "People & Blogs"
          },
          status: {
            privacyStatus: metadata.privacyStatus,
          },
        },
        media: {
          body: videoStream,
        },
      });

      const videoId = response.data.id!;
      const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;

      return {
        videoId,
        url: videoUrl,
      };
    } catch (error: any) {
      throw new Error(`YouTube upload failed: ${error.message}`);
    }
  }

  /**
   * Get OAuth2 authorization URL
   * @param scopes - YouTube API scopes
   * @returns Authorization URL
   */
  static getAuthUrl(clientId: string, clientSecret: string, redirectUri: string): string {
    const oauth2Client = new google.auth.OAuth2(clientId, clientSecret, redirectUri);

    const scopes = ['https://www.googleapis.com/auth/youtube.upload'];

    return oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
    });
  }

  /**
   * Exchange authorization code for tokens
   * @param code - Authorization code from OAuth callback
   * @returns Tokens including refresh token
   */
  static async getTokens(
    code: string,
    clientId: string,
    clientSecret: string,
    redirectUri: string
  ): Promise<any> {
    const oauth2Client = new google.auth.OAuth2(clientId, clientSecret, redirectUri);

    const { tokens } = await oauth2Client.getToken(code);
    return tokens;
  }
}
