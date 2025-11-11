# Quick Start Guide - Video Upload Agent

## 🚀 Getting Started in 5 Minutes

### 1. Access the Upload Interface

The video upload agent is now running! Visit:
```
http://localhost:3000/upload
```

### 2. Configure API Credentials (Required)

Before you can upload videos, you need to set up API credentials:

#### Option A: Quick Test (Without Real Uploads)
The interface will work, but uploads will fail without credentials. You can test the UI functionality.

#### Option B: Full Setup (For Real Uploads)

**For YouTube:**
1. Create a project in [Google Cloud Console](https://console.cloud.google.com/)
2. Enable YouTube Data API v3
3. Create OAuth 2.0 credentials
4. Run the setup script:
   ```bash
   node scripts/setup-youtube-auth.js
   ```
5. Follow the prompts to get your refresh token

**For TikTok:**
1. Create an app in [TikTok for Developers](https://developers.tiktok.com/)
2. Enable Content Posting API
3. Run the setup script:
   ```bash
   node scripts/setup-tiktok-auth.js
   ```
4. Follow the prompts to get your access token

**Add credentials to `.env.local`:**
```bash
cp .env.example .env.local
# Edit .env.local with your credentials
```

### 3. Upload Your First Video

1. **Select Platform**: Choose YouTube, TikTok, or Both
2. **Upload Video**: Drag & drop or click to browse
3. **Add Details**:
   - Title (required)
   - Description (optional)
   - Tags (optional, comma-separated)
   - Privacy settings
4. **Click Upload**: Watch the progress bar
5. **Get Results**: Direct links to your uploaded videos

## 📋 Video Requirements

### YouTube
- Max size: 256 GB
- Formats: MP4, MOV, AVI, WMV, FLV, WebM
- Recommended: MP4, 1080p, H.264

### TikTok
- Max size: 287 MB
- Formats: MP4, MOV, WebM
- Recommended: MP4, 1080x1920 (9:16), 15-60 seconds

## 🎯 Features

✅ Upload to YouTube, TikTok, or both simultaneously
✅ Drag-and-drop interface
✅ Real-time upload progress
✅ Video validation
✅ Metadata support (title, description, tags)
✅ Privacy settings
✅ Direct links to uploaded videos

## 📚 Documentation

For detailed setup instructions, see:
- **VIDEO_UPLOAD_AGENT_README.md** - Complete documentation
- **scripts/setup-youtube-auth.js** - YouTube OAuth helper
- **scripts/setup-tiktok-auth.js** - TikTok OAuth helper

## 🔧 Troubleshooting

**"Credentials not configured" error:**
- Make sure you've created `.env.local` with your API credentials
- Restart the dev server after adding credentials

**Upload fails:**
- Check video format and size requirements
- Verify your API credentials are valid
- Check browser console for detailed errors

**Need help?**
- Check the console logs in your browser (F12)
- Review the detailed README: VIDEO_UPLOAD_AGENT_README.md

## 🎉 You're Ready!

The video upload agent is fully functional. Start uploading your videos to YouTube and TikTok!

**Note:** Without API credentials, the UI will work but uploads will fail. Set up credentials following the instructions above for full functionality.
