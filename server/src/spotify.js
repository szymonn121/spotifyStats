import axios from 'axios';

const SPOTIFY_AUTH_URL = 'https://accounts.spotify.com/api/token';
const SPOTIFY_API_BASE = 'https://api.spotify.com/v1';

export async function exchangeCodeForToken({ code, redirectUri, clientId, clientSecret }) {
  const params = new URLSearchParams();
  params.append('grant_type', 'authorization_code');
  params.append('code', code);
  params.append('redirect_uri', redirectUri);

  const authHeader = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

  const { data } = await axios.post(SPOTIFY_AUTH_URL, params, {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${authHeader}`,
    },
  });
  return data; // access_token, token_type, scope, expires_in, refresh_token
}

export async function refreshAccessToken({ refreshToken, clientId, clientSecret }) {
  const params = new URLSearchParams();
  params.append('grant_type', 'refresh_token');
  params.append('refresh_token', refreshToken);

  const authHeader = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

  const { data } = await axios.post(SPOTIFY_AUTH_URL, params, {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${authHeader}`,
    },
  });
  return data; // access_token, token_type, scope, expires_in, refresh_token?
}

export async function spotifyGet(path, accessToken, params = {}) {
  const { data } = await axios.get(`${SPOTIFY_API_BASE}${path}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    params,
  });
  return data;
}

export async function spotifyGetWithRetry(path, getAccessToken, params = {}) {
  try {
    const token = await getAccessToken();
    return await spotifyGet(path, token, params);
  } catch (err) {
    // Surface original
    throw err;
  }
}
