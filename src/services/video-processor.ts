export interface VideoValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export interface VideoRequirements {
  maxSizeBytes: number;
  maxDurationSeconds: number;
  allowedFormats: string[];
  minWidth?: number;
  minHeight?: number;
}

export class VideoProcessor {
  /**
   * YouTube video requirements
   */
  static readonly YOUTUBE_REQUIREMENTS: VideoRequirements = {
    maxSizeBytes: 256 * 1024 * 1024 * 1024, // 256 GB
    maxDurationSeconds: 12 * 60 * 60, // 12 hours (for verified accounts)
    allowedFormats: [
      'video/mp4',
      'video/mpeg',
      'video/quicktime',
      'video/x-msvideo',
      'video/x-ms-wmv',
      'video/x-flv',
      'video/webm',
      'video/3gpp',
    ],
  };

  /**
   * TikTok video requirements
   */
  static readonly TIKTOK_REQUIREMENTS: VideoRequirements = {
    maxSizeBytes: 287 * 1024 * 1024, // 287 MB
    maxDurationSeconds: 10 * 60, // 10 minutes
    allowedFormats: ['video/mp4', 'video/quicktime', 'video/webm'],
    minWidth: 360,
    minHeight: 640,
  };

  /**
   * Validate video file for a specific platform
   */
  static validateVideo(
    file: { size: number; type: string; name: string },
    platform: 'youtube' | 'tiktok' | 'both'
  ): VideoValidationResult {
    const result: VideoValidationResult = {
      isValid: true,
      errors: [],
      warnings: [],
    };

    if (platform === 'youtube' || platform === 'both') {
      const youtubeValidation = this.validateForPlatform(file, this.YOUTUBE_REQUIREMENTS, 'YouTube');
      result.errors.push(...youtubeValidation.errors);
      result.warnings.push(...youtubeValidation.warnings);
    }

    if (platform === 'tiktok' || platform === 'both') {
      const tiktokValidation = this.validateForPlatform(file, this.TIKTOK_REQUIREMENTS, 'TikTok');
      result.errors.push(...tiktokValidation.errors);
      result.warnings.push(...tiktokValidation.warnings);
    }

    result.isValid = result.errors.length === 0;
    return result;
  }

  /**
   * Validate video against platform requirements
   */
  private static validateForPlatform(
    file: { size: number; type: string; name: string },
    requirements: VideoRequirements,
    platformName: string
  ): VideoValidationResult {
    const result: VideoValidationResult = {
      isValid: true,
      errors: [],
      warnings: [],
    };

    // Check file size
    if (file.size > requirements.maxSizeBytes) {
      result.errors.push(
        `${platformName}: File size (${this.formatBytes(file.size)}) exceeds maximum allowed size (${this.formatBytes(requirements.maxSizeBytes)})`
      );
    }

    // Check file format
    if (!requirements.allowedFormats.includes(file.type)) {
      result.errors.push(
        `${platformName}: File format "${file.type}" is not supported. Allowed formats: ${requirements.allowedFormats.join(', ')}`
      );
    }

    // Add warnings for optimal formats
    if (file.type !== 'video/mp4') {
      result.warnings.push(`${platformName}: MP4 format is recommended for best compatibility`);
    }

    return result;
  }

  /**
   * Format bytes to human-readable string
   */
  private static formatBytes(bytes: number): string {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  }

  /**
   * Get recommended video settings for both platforms
   */
  static getRecommendedSettings(): {
    youtube: string[];
    tiktok: string[];
  } {
    return {
      youtube: [
        'Format: MP4 (H.264 codec)',
        'Resolution: 1920x1080 (1080p) or higher',
        'Frame rate: 24, 25, 30, 48, 50, or 60 fps',
        'Bitrate: 8-12 Mbps for 1080p',
        'Audio: AAC-LC, 128 kbps or higher',
      ],
      tiktok: [
        'Format: MP4 or MOV',
        'Resolution: 1080x1920 (9:16 aspect ratio)',
        'Duration: 15-60 seconds for shorts',
        'Frame rate: 23-60 fps',
        'Bitrate: 3-5 Mbps',
        'Audio: AAC, 128 kbps',
      ],
    };
  }
}
