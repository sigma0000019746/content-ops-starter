/**
 * TikTok OAuth Setup Helper
 * 
 * This script helps you obtain TikTok OAuth credentials.
 * Run: node scripts/setup-tiktok-auth.js
 */

const readline = require('readline');
const axios = require('axios');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(query) {
  return new Promise((resolve) => rl.question(query, resolve));
}

async function main() {
  console.log('\n=== TikTok OAuth Setup ===\n');
  console.log('This script will help you obtain TikTok OAuth credentials.\n');

  // Get credentials from user
  const clientKey = await question('Enter your TikTok Client Key: ');
  const clientSecret = await question('Enter your TikTok Client Secret: ');
  const redirectUri = await question('Enter your Redirect URI (default: http://localhost:3000/api/auth/tiktok/callback): ') || 'http://localhost:3000/api/auth/tiktok/callback';

  if (!clientKey || !clientSecret) {
    console.error('\nError: Client Key and Client Secret are required.');
    rl.close();
    return;
  }

  // Generate auth URL
  const scopes = ['video.upload', 'video.publish'];
  const csrfState = Math.random().toString(36).substring(7);
  const authUrl = `https://www.tiktok.com/v2/auth/authorize?client_key=${clientKey}&scope=${scopes.join(',')}&response_type=code&redirect_uri=${encodeURIComponent(redirectUri)}&state=${csrfState}`;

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
    // Exchange code for access token
    const response = await axios.post('https://open.tiktokapis.com/v2/oauth/token/', {
      client_key: clientKey,
      client_secret: clientSecret,
      code: code,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri,
    }, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });

    const { access_token, refresh_token, expires_in } = response.data;
    
    console.log('\n=== Success! ===\n');
    console.log('Add these to your .env.local file:\n');
    console.log(`TIKTOK_CLIENT_KEY=${clientKey}`);
    console.log(`TIKTOK_CLIENT_SECRET=${clientSecret}`);
    console.log(`TIKTOK_ACCESS_TOKEN=${access_token}`);
    if (refresh_token) {
      console.log(`TIKTOK_REFRESH_TOKEN=${refresh_token}`);
    }
    console.log('\n');
    console.log(`Note: Access token expires in ${expires_in} seconds`);
    console.log('You may need to refresh the token periodically.\n');
  } catch (error) {
    console.error('\nError exchanging code for tokens:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    } else {
      console.error(error.message);
    }
  }

  rl.close();
}

main().catch(console.error);
