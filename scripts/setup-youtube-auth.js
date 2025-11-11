/**
 * YouTube OAuth Setup Helper
 * 
 * This script helps you obtain YouTube OAuth credentials.
 * Run: node scripts/setup-youtube-auth.js
 */

const readline = require('readline');
const { google } = require('googleapis');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(query) {
  return new Promise((resolve) => rl.question(query, resolve));
}

async function main() {
  console.log('\n=== YouTube OAuth Setup ===\n');
  console.log('This script will help you obtain YouTube OAuth credentials.\n');

  // Get credentials from user
  const clientId = await question('Enter your YouTube Client ID: ');
  const clientSecret = await question('Enter your YouTube Client Secret: ');
  const redirectUri = await question('Enter your Redirect URI (default: http://localhost:3000/api/auth/youtube/callback): ') || 'http://localhost:3000/api/auth/youtube/callback';

  if (!clientId || !clientSecret) {
    console.error('\nError: Client ID and Client Secret are required.');
    rl.close();
    return;
  }

  // Create OAuth2 client
  const oauth2Client = new google.auth.OAuth2(
    clientId,
    clientSecret,
    redirectUri
  );

  // Generate auth URL
  const scopes = ['https://www.googleapis.com/auth/youtube.upload'];
  const authUrl = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: scopes,
    prompt: 'consent',
  });

  console.log('\n=== Step 1: Authorize the Application ===');
  console.log('\nVisit this URL in your browser:\n');
  console.log(authUrl);
  console.log('\n');

  const code = await question('Enter the authorization code from the redirect URL: ');

  if (!code) {
    console.error('\nError: Authorization code is required.');
    rl.close();
    return;
  }

  try {
    // Exchange code for tokens
    const { tokens } = await oauth2Client.getToken(code);
    
    console.log('\n=== Success! ===\n');
    console.log('Add these to your .env.local file:\n');
    console.log(`YOUTUBE_CLIENT_ID=${clientId}`);
    console.log(`YOUTUBE_CLIENT_SECRET=${clientSecret}`);
    console.log(`YOUTUBE_REDIRECT_URI=${redirectUri}`);
    console.log(`YOUTUBE_REFRESH_TOKEN=${tokens.refresh_token}`);
    console.log('\n');
  } catch (error) {
    console.error('\nError exchanging code for tokens:', error.message);
  }

  rl.close();
}

main().catch(console.error);
