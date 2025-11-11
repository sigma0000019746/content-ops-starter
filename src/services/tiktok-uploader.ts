import axios from 'axios';
import fs from 'fs';
import FormData from 'form-data';

export interface TikTokCredentials {
  accessToken: string;
}

export interface TikTokVideoMetadata {
  title: string;
  privacyLevel: 'PUBLIC_TO_EVERYONE' | 'MUTUAL_FOLLOW_FRIENDS' | 'SELF_ONLY';
  disableComment?: boolean;
  disableDuet?: boolean;
  disableStitch?: boolean;
}

export class TikTokUploader {
  private accessToken: string;
  private baseUrl = 'https://open.tiktokapis.com/v2';

  constructor(credentials: TikTokCredentials) {
    this.accessToken = credentials.accessToken;
  }

  /**
   * Upload a video to TikTok
   * @param videoPath - Path to the video file or Buffer
   * @param metadata - Video metadata
   * @returns Upload response with video ID
   */
  async uploadVideo(
    videoPath: string | Buffer,
    metadata: TikTokVideoMetadata
  ): Promise<{ videoId: string; shareUrl: string }> {
    try {
      // Step 1: Initialize upload
      const initResponse = await this.initializeUpload(metadata);
      const { publish_id, upload_url } = initResponse;

      // Step 2: Upload video file
      await this.uploadVideoFile(upload_url, videoPath);

      // Step 3: Publish video
      const publishResponse = await this.publishVideo(publish_id);

      return {
        videoId: publish_id,
        shareUrl: publishResponse.share_url || '',
      };
    } catch (error: any) {
      throw new Error(`TikTok upload failed: ${error.message}`);
    }
  }

  /**
   * Initialize video upload
   */
  private async initializeUpload(metadata: TikTokVideoMetadata): Promise<any> {
    const response = await axios.post(
      `${this.baseUrl}/post/publish/video/init/`,
      {
        post_info: {
          title: metadata.title,
          privacy_level: metadata.privacyLevel,
          disable_comment: metadata.disableComment || false,
          disable_duet: metadata.disableDuet || false,
          disable_stitch: metadata.disableStitch || false,
        },
        source_info: {
          source: 'FILE_UPLOAD',
          video_size: 0, // Will be updated during upload
        },
      },
      {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data.data;
  }

  /**
   * Upload video file to TikTok's upload URL
   */
  private async uploadVideoFile(uploadUrl: string, videoPath: string | Buffer): Promise<void> {
    const formData = new FormData();

    if (Buffer.isBuffer(videoPath)) {
      formData.append('video', videoPath, {
        filename: 'video.mp4',
        contentType: 'video/mp4',
      });
    } else {
      formData.append('video', fs.createReadStream(videoPath));
    }

    await axios.put(uploadUrl, formData, {
      headers: {
        ...formData.getHeaders(),
        'Content-Type': 'video/mp4',
      },
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
    });
  }

  /**
   * Publish the uploaded video
   */
  private async publishVideo(publishId: string): Promise<any> {
    const response = await axios.post(
      `${this.baseUrl}/post/publish/status/fetch/`,
      {
        publish_id: publishId,
      },
      {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data.data;
  }

  /**
   * Get OAuth2 authorization URL for TikTok
   */
  static getAuthUrl(clientKey: string, redirectUri: string): string {
    const scopes = ['video.upload', 'video.publish'];
    const csrfState = Math.random().toString(36).substring(7);

    return `https://www.tiktok.com/v2/auth/authorize?client_key=${clientKey}&scope=${scopes.join(',')}&response_type=code&redirect_uri=${encodeURIComponent(redirectUri)}&state=${csrfState}`;
  }

  /**
   * Exchange authorization code for access token
   */
  static async getAccessToken(
    code: string,
    clientKey: string,
    clientSecret: string,
    redirectUri: string
  ): Promise<string> {
    const response = await axios.post('https://open.tiktokapis.com/v2/oauth/token/', {
      client_key: clientKey,
      client_secret: clientSecret,
      code: code,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri,
    });

    return response.data.access_token;
  }
}
