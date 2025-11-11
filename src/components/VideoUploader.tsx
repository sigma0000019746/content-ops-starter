import React, { useState, useRef } from 'react';
import classNames from 'classnames';

interface UploadResult {
  platform: string;
  success: boolean;
  videoId?: string;
  url?: string;
  shareUrl?: string;
  error?: string;
}

export default function VideoUploader() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [platform, setPlatform] = useState<'youtube' | 'tiktok' | 'both'>('both');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const [privacyStatus, setPrivacyStatus] = useState<'public' | 'private' | 'unlisted'>('private');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [results, setResults] = useState<UploadResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileSelect = (file: File) => {
    if (!file.type.startsWith('video/')) {
      setError('Please select a valid video file');
      return;
    }

    setSelectedFile(file);
    setError(null);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('Please select a video file');
      return;
    }

    if (!title.trim()) {
      setError('Please enter a video title');
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setResults([]);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('video', selectedFile);
      formData.append('title', title);
      formData.append('description', description);
      formData.append('tags', tags);
      formData.append('privacyStatus', privacyStatus);

      const endpoint = `/api/upload/${platform}`;

      const xhr = new XMLHttpRequest();

      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const progress = Math.round((e.loaded / e.total) * 100);
          setUploadProgress(progress);
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          const response = JSON.parse(xhr.responseText);

          if (platform === 'both') {
            const uploadResults: UploadResult[] = [];

            if (response.youtube) {
              uploadResults.push({
                platform: 'YouTube',
                success: response.youtube.success,
                videoId: response.youtube.videoId,
                url: response.youtube.url,
                error: response.youtube.error,
              });
            }

            if (response.tiktok) {
              uploadResults.push({
                platform: 'TikTok',
                success: response.tiktok.success,
                videoId: response.tiktok.videoId,
                shareUrl: response.tiktok.shareUrl,
                error: response.tiktok.error,
              });
            }

            setResults(uploadResults);
          } else {
            setResults([
              {
                platform: platform === 'youtube' ? 'YouTube' : 'TikTok',
                success: response.success,
                videoId: response.videoId,
                url: response.url,
                shareUrl: response.shareUrl,
                error: response.error,
              },
            ]);
          }

          setUploading(false);
        } else {
          const response = JSON.parse(xhr.responseText);
          setError(response.error || 'Upload failed');
          setUploading(false);
        }
      });

      xhr.addEventListener('error', () => {
        setError('Network error occurred');
        setUploading(false);
      });

      xhr.open('POST', endpoint);
      xhr.send(formData);
    } catch (err: any) {
      setError(err.message || 'Upload failed');
      setUploading(false);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">Video Upload Agent</h1>
        <p className="text-gray-600 mb-8">Upload your video shorts to YouTube and TikTok</p>

        {/* Platform Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Select Platform</label>
          <div className="flex gap-4">
            <button
              onClick={() => setPlatform('youtube')}
              className={classNames(
                'flex-1 py-3 px-4 rounded-lg font-medium transition-colors',
                platform === 'youtube'
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              )}
            >
              YouTube
            </button>
            <button
              onClick={() => setPlatform('tiktok')}
              className={classNames(
                'flex-1 py-3 px-4 rounded-lg font-medium transition-colors',
                platform === 'tiktok'
                  ? 'bg-black text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              )}
            >
              TikTok
            </button>
            <button
              onClick={() => setPlatform('both')}
              className={classNames(
                'flex-1 py-3 px-4 rounded-lg font-medium transition-colors',
                platform === 'both'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              )}
            >
              Both Platforms
            </button>
          </div>
        </div>

        {/* File Upload Area */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={classNames(
            'border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors mb-6',
            isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
          )}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            onChange={handleFileInputChange}
            className="hidden"
          />

          {selectedFile ? (
            <div>
              <div className="text-4xl mb-2">🎥</div>
              <p className="text-lg font-medium text-gray-800">{selectedFile.name}</p>
              <p className="text-sm text-gray-500">{formatFileSize(selectedFile.size)}</p>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedFile(null);
                }}
                className="mt-2 text-sm text-red-600 hover:text-red-700"
              >
                Remove
              </button>
            </div>
          ) : (
            <div>
              <div className="text-4xl mb-2">📁</div>
              <p className="text-lg font-medium text-gray-800">Drop your video here</p>
              <p className="text-sm text-gray-500">or click to browse</p>
            </div>
          )}
        </div>

        {/* Video Metadata */}
        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter video title"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter video description"
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tags (comma-separated)
            </label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="tag1, tag2, tag3"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {(platform === 'youtube' || platform === 'both') && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Privacy Status</label>
              <select
                value={privacyStatus}
                onChange={(e) => setPrivacyStatus(e.target.value as any)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="private">Private</option>
                <option value="unlisted">Unlisted</option>
                <option value="public">Public</option>
              </select>
            </div>
          )}
        </div>

        {/* Upload Button */}
        <button
          onClick={handleUpload}
          disabled={uploading || !selectedFile}
          className={classNames(
            'w-full py-3 px-6 rounded-lg font-medium text-white transition-colors',
            uploading || !selectedFile
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-700'
          )}
        >
          {uploading ? 'Uploading...' : 'Upload Video'}
        </button>

        {/* Upload Progress */}
        {uploading && (
          <div className="mt-6">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Upload Progress</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 font-medium">Error</p>
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {/* Upload Results */}
        {results.length > 0 && (
          <div className="mt-6 space-y-4">
            <h3 className="text-lg font-semibold text-gray-800">Upload Results</h3>
            {results.map((result, index) => (
              <div
                key={index}
                className={classNames(
                  'p-4 rounded-lg border',
                  result.success
                    ? 'bg-green-50 border-green-200'
                    : 'bg-red-50 border-red-200'
                )}
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="font-medium text-gray-800">{result.platform}</p>
                  <span
                    className={classNames(
                      'px-3 py-1 rounded-full text-sm font-medium',
                      result.success
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    )}
                  >
                    {result.success ? 'Success' : 'Failed'}
                  </span>
                </div>
                {result.success ? (
                  <div className="text-sm text-gray-600">
                    {result.url && (
                      <a
                        href={result.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline block"
                      >
                        View on {result.platform}
                      </a>
                    )}
                    {result.shareUrl && (
                      <a
                        href={result.shareUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline block"
                      >
                        View on {result.platform}
                      </a>
                    )}
                    {result.videoId && (
                      <p className="text-gray-500 mt-1">Video ID: {result.videoId}</p>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-red-600">{result.error}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
