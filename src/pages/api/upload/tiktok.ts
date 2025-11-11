import type { NextApiRequest, NextApiResponse } from 'next';
import formidable from 'formidable';
import fs from 'fs';
import { TikTokUploader } from '../../../services/tiktok-uploader';
import { VideoProcessor } from '../../../services/video-processor';

export const config = {
  api: {
    bodyParser: false,
  },
};

interface UploadResponse {
  success: boolean;
  videoId?: string;
  shareUrl?: string;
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
      maxFileSize: 287 * 1024 * 1024, // 287 MB
      keepExtensions: true,
    });

    const [fields, files] = await form.parse(req);

    const videoFile = files.video?.[0];
    if (!videoFile) {
      return res.status(400).json({ success: false, error: 'No video file provided' });
    }

    // Extract metadata
    const title = fields.title?.[0] || 'Untitled Video';
    const privacyLevel = (fields.privacyLevel?.[0] || 'PUBLIC_TO_EVERYONE') as
      | 'PUBLIC_TO_EVERYONE'
      | 'MUTUAL_FOLLOW_FRIENDS'
      | 'SELF_ONLY';
    const disableComment = fields.disableComment?.[0] === 'true';
    const disableDuet = fields.disableDuet?.[0] === 'true';
    const disableStitch = fields.disableStitch?.[0] === 'true';

    // Validate video
    const validation = VideoProcessor.validateVideo(
      {
        size: videoFile.size,
        type: videoFile.mimetype || 'video/mp4',
        name: videoFile.originalFilename || 'video.mp4',
      },
      'tiktok'
    );

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        error: `Validation failed: ${validation.errors.join(', ')}`,
      });
    }

    // Get TikTok credentials from environment
    const accessToken = process.env.TIKTOK_ACCESS_TOKEN || '';

    if (!accessToken) {
      return res.status(500).json({
        success: false,
        error: 'TikTok access token not configured. Please set TIKTOK_ACCESS_TOKEN environment variable.',
      });
    }

    // Upload to TikTok
    const uploader = new TikTokUploader({ accessToken });
    const result = await uploader.uploadVideo(videoFile.filepath, {
      title,
      privacyLevel,
      disableComment,
      disableDuet,
      disableStitch,
    });

    // Clean up temporary file
    fs.unlinkSync(videoFile.filepath);

    return res.status(200).json({
      success: true,
      videoId: result.videoId,
      shareUrl: result.shareUrl,
    });
  } catch (error: any) {
    console.error('TikTok upload error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Upload failed',
    });
  }
}
