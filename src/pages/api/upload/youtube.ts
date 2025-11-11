import type { NextApiRequest, NextApiResponse } from 'next';
import formidable from 'formidable';
import fs from 'fs';
import { YouTubeUploader } from '../../../services/youtube-uploader';
import { VideoProcessor } from '../../../services/video-processor';

export const config = {
  api: {
    bodyParser: false,
  },
};

interface UploadResponse {
  success: boolean;
  videoId?: string;
  url?: string;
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
      maxFileSize: 256 * 1024 * 1024 * 1024, // 256 GB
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
    const privacyStatus = (fields.privacyStatus?.[0] || 'private') as 'public' | 'private' | 'unlisted';

    // Validate video
    const validation = VideoProcessor.validateVideo(
      {
        size: videoFile.size,
        type: videoFile.mimetype || 'video/mp4',
        name: videoFile.originalFilename || 'video.mp4',
      },
      'youtube'
    );

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        error: `Validation failed: ${validation.errors.join(', ')}`,
      });
    }

    // Get YouTube credentials from environment
    const credentials = {
      clientId: process.env.YOUTUBE_CLIENT_ID || '',
      clientSecret: process.env.YOUTUBE_CLIENT_SECRET || '',
      redirectUri: process.env.YOUTUBE_REDIRECT_URI || '',
      refreshToken: process.env.YOUTUBE_REFRESH_TOKEN || '',
    };

    if (!credentials.clientId || !credentials.clientSecret || !credentials.refreshToken) {
      return res.status(500).json({
        success: false,
        error: 'YouTube credentials not configured. Please set environment variables.',
      });
    }

    // Upload to YouTube
    const uploader = new YouTubeUploader(credentials);
    const result = await uploader.uploadVideo(videoFile.filepath, {
      title,
      description,
      tags,
      privacyStatus,
    });

    // Clean up temporary file
    fs.unlinkSync(videoFile.filepath);

    return res.status(200).json({
      success: true,
      videoId: result.videoId,
      url: result.url,
    });
  } catch (error: any) {
    console.error('YouTube upload error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Upload failed',
    });
  }
}
