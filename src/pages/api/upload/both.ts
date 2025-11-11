import type { NextApiRequest, NextApiResponse } from 'next';
import formidable from 'formidable';
import fs from 'fs';
import { YouTubeUploader } from '../../../services/youtube-uploader';
import { TikTokUploader } from '../../../services/tiktok-uploader';
import { VideoProcessor } from '../../../services/video-processor';

export const config = {
  api: {
    bodyParser: false,
  },
};

interface UploadResponse {
  success: boolean;
  youtube?: {
    success: boolean;
    videoId?: string;
    url?: string;
    error?: string;
  };
  tiktok?: {
    success: boolean;
    videoId?: string;
    shareUrl?: string;
    error?: string;
  };
  error?: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<UploadResponse>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  try {
    // Parse form data
    const form = formidable({
      maxFileSize: 287 * 1024 * 1024, // Use TikTok's limit (smaller)
      keepExtensions: true,
    });

    const [fields, files] = await form.parse(req);

    const videoFile = files.video?.[0];
    if (!videoFile) {
      return res.status(400).json({ success: false, error: 'No video file provided' });
    }

    // Extract metadata
    const title = fields.title?.[0] || 'Untitled Video';
    const description = fields.description?.[0] || '';
    const tags = fields.tags?.[0] ? fields.tags[0].split(',').map((tag) => tag.trim()) : [];

    // Validate video for both platforms
    const validation = VideoProcessor.validateVideo(
      {
        size: videoFile.size,
        type: videoFile.mimetype || 'video/mp4',
        name: videoFile.originalFilename || 'video.mp4',
      },
      'both'
    );

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        error: `Validation failed: ${validation.errors.join(', ')}`,
      });
    }

    const response: UploadResponse = { success: true };

    // Upload to YouTube
    try {
      const youtubeCredentials = {
        clientId: process.env.YOUTUBE_CLIENT_ID || '',
        clientSecret: process.env.YOUTUBE_CLIENT_SECRET || '',
        redirectUri: process.env.YOUTUBE_REDIRECT_URI || '',
        refreshToken: process.env.YOUTUBE_REFRESH_TOKEN || '',
      };

      if (youtubeCredentials.clientId && youtubeCredentials.clientSecret && youtubeCredentials.refreshToken) {
        const youtubeUploader = new YouTubeUploader(youtubeCredentials);
        const youtubeResult = await youtubeUploader.uploadVideo(videoFile.filepath, {
          title,
          description,
          tags,
          privacyStatus: 'private',
        });

        response.youtube = {
          success: true,
          videoId: youtubeResult.videoId,
          url: youtubeResult.url,
        };
      } else {
        response.youtube = {
          success: false,
          error: 'YouTube credentials not configured',
        };
      }
    } catch (error: any) {
      response.youtube = {
        success: false,
        error: error.message,
      };
    }

    // Upload to TikTok
    try {
      const tiktokAccessToken = process.env.TIKTOK_ACCESS_TOKEN || '';

      if (tiktokAccessToken) {
        const tiktokUploader = new TikTokUploader({ accessToken: tiktokAccessToken });
        const tiktokResult = await tiktokUploader.uploadVideo(videoFile.filepath, {
          title,
          privacyLevel: 'SELF_ONLY',
        });

        response.tiktok = {
          success: true,
          videoId: tiktokResult.videoId,
          shareUrl: tiktokResult.shareUrl,
        };
      } else {
        response.tiktok = {
          success: false,
          error: 'TikTok access token not configured',
        };
      }
    } catch (error: any) {
      response.tiktok = {
        success: false,
        error: error.message,
      };
    }

    // Clean up temporary file
    fs.unlinkSync(videoFile.filepath);

    // Check if at least one upload succeeded
    const hasSuccess = response.youtube?.success || response.tiktok?.success;
    if (!hasSuccess) {
      return res.status(500).json({
        ...response,
        success: false,
        error: 'Both uploads failed',
      });
    }

    return res.status(200).json(response);
  } catch (error: any) {
    console.error('Upload error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Upload failed',
    });
  }
}
