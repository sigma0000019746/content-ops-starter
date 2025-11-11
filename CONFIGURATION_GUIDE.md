# Configuration Guide - Video Upload Agent

## 🔑 API Credentials Setup

This guide will help you obtain and configure API credentials for YouTube and TikTok.

---

## YouTube API Setup

### Step 1: Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click "Select a project" → "New Project"
3. Enter project name (e.g., "Video Upload Agent")
4. Click "Create"

### Step 2: Enable YouTube Data API

1. In your project, go to "APIs & Services" → "Library"
2. Search for "YouTube Data API v3"
3. Click on it and press "Enable"

### Step 3: Create OAuth 2.0 Credentials

1. Go to "APIs & Services" → "Credentials"
2. Click "Create Credentials" → "OAuth client ID"
3. If prompted, configure the OAuth consent screen:
   - User Type: External
   - App name: Video Upload Agent
   - User support email: Your email
   - Developer contact: Your email
   - Scopes: Add `../auth/youtube.upload`
   - Test users: Add your Google account
4. Create OAuth client ID:
   - Application type: Web application
   - Name: Video Upload Agent
   - Authorized redirect URIs: `http://localhost:3000/api/auth/youtube/callback`
5. Click "Create"
6. Copy the **Client ID** and **Client Secret**

### Step 4: Get Refresh Token

Run the interactive setup script:

```bash
node scripts/setup-youtube-auth.js
```

Follow the prompts:
1. Enter your Client ID
2. Enter your Client Secret
3. Enter redirect URI (or press Enter for default)
4. Visit the authorization URL in your browser
5. Sign in with your Google account
6. Grant permissions
7. Copy the authorization code from the URL
8. Paste it into the terminal
9. Copy the refresh token from the output

### Step 5: Add to Environment Variables

Add to `.env.local`:
```env
YOUTUBE_CLIENT_ID=your_client_id_here
YOUTUBE_CLIENT_SECRET=your_client_secret_here
YOUTUBE_REDIRECT_URI=http://localhost:3000/api/auth/youtube/callback
YOUTUBE_REFRESH_TOKEN=your_refresh_token_here
```

---

## TikTok API Setup

### Step 1: Create TikTok Developer Account

1. Go to [TikTok for Developers](https://developers.tiktok.com/)
2. Sign in with your TikTok account
3. Complete the developer registration

### Step 2: Create an App

1. Go to "Manage apps" → "Create an app"
2. Fill in app details:
   - App name: Video Upload Agent
   - Category: Content & Publishing
   - Description: AI agent for uploading videos
3. Click "Create"

### Step 3: Configure App Settings

1. In your app dashboard, go to "Settings"
2. Add redirect URI: `http://localhost:3000/api/auth/tiktok/callback`
3. Enable required permissions:
   - `video.upload` - Upload videos
   - `video.publish` - Publish videos
4. Save settings
5. Copy your **Client Key** and **Client Secret**

### Step 4: Get Access Token

Run the interactive setup script:

```bash
node scripts/setup-tiktok-auth.js
```

Follow the prompts:
1. Enter your Client Key
2. Enter your Client Secret
3. Enter redirect URI (or press Enter for default)
4. Visit the authorization URL in your browser
5. Sign in with your TikTok account
6. Grant permissions
7. Copy the authorization code from the URL
8. Paste it into the terminal
9. Copy the access token from the output

### Step 5: Add to Environment Variables

Add to `.env.local`:
```env
TIKTOK_CLIENT_KEY=your_client_key_here
TIKTOK_CLIENT_SECRET=your_client_secret_here
TIKTOK_ACCESS_TOKEN=your_access_token_here
```

---

## Complete .env.local Example

```env
# YouTube API Credentials
YOUTUBE_CLIENT_ID=123456789-abcdefghijklmnop.apps.googleusercontent.com
YOUTUBE_CLIENT_SECRET=GOCSPX-abcdefghijklmnopqrstuvwx
YOUTUBE_REDIRECT_URI=http://localhost:3000/api/auth/youtube/callback
YOUTUBE_REFRESH_TOKEN=1//0abcdefghijklmnopqrstuvwxyz

# TikTok API Credentials
TIKTOK_CLIENT_KEY=abcdefghijklmnop
TIKTOK_CLIENT_SECRET=1234567890abcdefghijklmnopqrstuv
TIKTOK_ACCESS_TOKEN=act.abcdefghijklmnopqrstuvwxyz1234567890
```

---

## Verification

### Test YouTube Connection

1. Start the dev server: `npm run dev`
2. Go to http://localhost:3000/upload
3. Select "YouTube" platform
4. Upload a test video
5. Check if upload succeeds

### Test TikTok Connection

1. Select "TikTok" platform
2. Upload a test video (max 287 MB)
3. Check if upload succeeds

### Test Both Platforms

1. Select "Both Platforms"
2. Upload a test video
3. Verify uploads to both platforms

---

## Troubleshooting

### YouTube Issues

**"Invalid credentials" error:**
- Verify Client ID and Client Secret are correct
- Make sure you copied them completely
- Check for extra spaces

**"Invalid grant" error:**
- Your refresh token may have expired
- Run `setup-youtube-auth.js` again to get a new token
- Make sure you selected "offline access" during OAuth

**"Quota exceeded" error:**
- YouTube API has daily quotas
- Default quota: 10,000 units/day
- One upload costs ~1,600 units
- Request quota increase in Google Cloud Console

### TikTok Issues

**"Invalid access token" error:**
- TikTok access tokens expire (usually 24 hours)
- Run `setup-tiktok-auth.js` to get a new token
- Consider implementing token refresh logic

**"Permission denied" error:**
- Verify your app has `video.upload` and `video.publish` permissions
- Check if your TikTok account is eligible for Content Posting API
- Some regions may have restrictions

**"Video too large" error:**
- TikTok has a 287 MB limit
- Compress your video before uploading
- Use recommended settings: MP4, H.264, 1080x1920

### General Issues

**"Credentials not configured" error:**
- Make sure `.env.local` exists in the project root
- Restart the dev server after adding credentials
- Check that variable names match exactly

**Upload fails silently:**
- Check browser console (F12) for errors
- Check server logs in terminal
- Verify video format is supported

**"Network error" during upload:**
- Check your internet connection
- Large files may timeout - try a smaller video first
- Verify API endpoints are accessible

---

## Security Best Practices

1. **Never commit `.env.local`** to version control
2. **Keep credentials secret** - don't share them
3. **Rotate tokens regularly** for security
4. **Use environment variables** in production
5. **Enable 2FA** on your Google and TikTok accounts
6. **Monitor API usage** to detect unauthorized access
7. **Set up quota alerts** in Google Cloud Console

---

## Production Deployment

When deploying to production (Vercel, Netlify, etc.):

1. Add environment variables in your hosting platform's dashboard
2. Update redirect URIs to your production domain
3. Update OAuth consent screen with production URL
4. Consider implementing:
   - Token refresh logic
   - Rate limiting
   - Upload queue system
   - Error logging and monitoring

---

## Need Help?

- **YouTube API Docs**: https://developers.google.com/youtube/v3
- **TikTok API Docs**: https://developers.tiktok.com/doc/content-posting-api-get-started
- **OAuth 2.0 Guide**: https://oauth.net/2/

For project-specific help, see:
- VIDEO_UPLOAD_AGENT_README.md
- QUICK_START.md
