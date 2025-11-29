import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import TTLCache from './cache.js';
import { exchangeCodeForToken, refreshAccessToken, spotifyGet } from './spotify.js';

const app = express();
const PORT = process.env.PORT || 4000;
const CLIENT_ID = process.env.SPOTIFY_CLIENT_ID;
const CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET;
const REDIRECT_URI = process.env.SPOTIFY_REDIRECT_URI || `http://localhost:${PORT}/auth/callback`;

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error('Missing Spotify credentials in environment variables.');
}

app.use(express.json());
app.use(cors({
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'x-session-id', 'Authorization']
}));

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.get('/debug/sessions', (req, res) => {
  const sessions = Array.from(sessionStore.keys());
  return res.json({ count: sessions.length, sessions });
});

// In-memory stores (for demo/dev). Replace with persistent store for production.
const stateStore = new Map(); // state -> createdAt
const sessionStore = new Map(); // sessionId -> { accessToken, refreshToken, expiresAt }

const scopes = [
  'user-read-private',
  'user-read-email',
  'user-top-read',
  'user-read-recently-played',
  'user-read-playback-position',
  'user-library-read',
  'playlist-read-private',
  'playlist-read-collaborative',
  'user-read-currently-playing',
  'user-read-playback-state',
  'user-follow-read',
].join(' ');

app.get('/auth/login', (req, res) => {
  const state = uuidv4();
  stateStore.set(state, Date.now());
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: CLIENT_ID,
    scope: scopes,
    redirect_uri: REDIRECT_URI,
    state,
    show_dialog: 'true',
  }).toString();
  const url = `https://accounts.spotify.com/authorize?${params}`;
  return res.redirect(url);
});

app.get('/auth/callback', async (req, res) => {
  const { code, state, error } = req.query;
  if (error) return res.status(400).send(`Auth error: ${error}`);
  if (!state || !stateStore.has(state)) {
    return res.status(400).send('Invalid state');
  }
  stateStore.delete(state);

  try {
    const tokenData = await exchangeCodeForToken({
      code,
      redirectUri: REDIRECT_URI,
      clientId: CLIENT_ID,
      clientSecret: CLIENT_SECRET,
    });

    const now = Date.now();
    const sessionId = uuidv4();
    const expiresAt = now + (tokenData.expires_in - 60) * 1000;

    sessionStore.set(sessionId, {
      accessToken: tokenData.access_token,
      refreshToken: tokenData.refresh_token,
      expiresAt,
    });
    console.log(`[AUTH] New session created: ${sessionId}`);
    console.log(`[AUTH] Session expires at: ${new Date(expiresAt).toISOString()}`);
    console.log(`[AUTH] Total active sessions: ${sessionStore.size}`);

    // Return a minimal page that passes sessionId back to WebView or browser
    res.setHeader('Content-Type', 'text/html');
    return res.end(`<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>Spotify Auth Success</title>
<style>
  body{font-family:system-ui,-apple-system,Segoe UI,Roboto,Ubuntu,"Helvetica Neue",Arial;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;background:#0b1220;color:#e6edf3}
  .card{background:#121a2a;border:1px solid #22304d;border-radius:14px;padding:28px;max-width:520px;box-shadow:0 10px 30px rgba(0,0,0,.35)}
  h1{font-size:20px;margin:0 0 10px}
  p{opacity:.85;margin:0 0 10px}
  code{background:#0b1220;border:1px solid #22304d;border-radius:8px;padding:6px 8px;display:inline-block}
  .muted{opacity:.7}
</style>
</head>
<body>
  <div class="card">
    <h1>You're signed in to Spotify</h1>
    <p class="muted">This window can close automatically.</p>
    <p>Session ID:</p>
    <p><code>${sessionId}</code></p>
  </div>
  <script>
    (function(){
      const sessionId = ${JSON.stringify(sessionId)};
      // React Native WebView bridge
      if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'SPOTIFY_AUTH_SUCCESS', sessionId }));
      }
      // Post to opener window for popup-based web flow (cross-origin friendly)
      try {
        if (window.opener && typeof window.opener.postMessage === 'function') {
          window.opener.postMessage({ type: 'SPOTIFY_AUTH_SUCCESS', sessionId }, '*');
        }
      } catch (e) {}
      try {
        // BroadcastChannel for web apps running same origin
        const bc = new BroadcastChannel('spotify-auth');
        bc.postMessage({ type: 'SPOTIFY_AUTH_SUCCESS', sessionId });
        bc.close();
      } catch (e) {}
      // Attempt to auto-close if opened by script
      setTimeout(function(){
        try { window.close(); } catch (e) {}
      }, 400);
    })();
  </script>
</body>
</html>`);
  } catch (e) {
    console.error('Auth callback error:', e.response?.data || e.message);
    return res.status(500).send('Authentication failed');
  }
});

async function ensureAccessToken(sessionId) {
  const s = sessionStore.get(sessionId);
  if (!s) throw new Error('Invalid session');
  const now = Date.now();
  if (now < s.expiresAt - 5_000) {
    return s.accessToken;
  }
  // refresh
  const refreshed = await refreshAccessToken({
    refreshToken: s.refreshToken,
    clientId: CLIENT_ID,
    clientSecret: CLIENT_SECRET,
  });
  s.accessToken = refreshed.access_token;
  s.expiresAt = now + (refreshed.expires_in - 60) * 1000;
  if (refreshed.refresh_token) {
    s.refreshToken = refreshed.refresh_token;
  }
  sessionStore.set(sessionId, s);
  return s.accessToken;
}

function sessionRequired(req, res, next) {
  const sessionId = req.header('x-session-id');
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path} - Session: ${sessionId ? sessionId.slice(0,8)+'...' : 'NONE'}`);
  if (!sessionId || !sessionStore.has(sessionId)) {
    console.log(`[AUTH] Invalid session: ${sessionId}`);
    return res.status(401).json({ error: 'Missing or invalid session' });
  }
  req.sessionId = sessionId;
  next();
}

const cache = new TTLCache(60 * 1000); // 60s cache

async function proxyGet(req, res, path, params = {}) {
  const key = `${req.sessionId}:${path}:${JSON.stringify(params)}`;
  const cached = cache.get(key);
  if (cached) {
    console.log(`[CACHE HIT] ${path}`);
    return res.json(cached);
  }
  try {
    console.log(`[SPOTIFY] Fetching ${path}`);
    const accessToken = await ensureAccessToken(req.sessionId);
    const data = await spotifyGet(path, accessToken, params);
    cache.set(key, data);
    console.log(`[SPOTIFY] Success ${path}`);
    return res.json(data);
  } catch (e) {
    const status = e.response?.status || 500;
    const data = e.response?.data || { error: e.message };
    console.error(`[SPOTIFY ERROR] ${path}:`, e.message);
    if (e.response?.data) console.error('[SPOTIFY ERROR] Response:', e.response.data);
    return res.status(status).json(data);
  }
}

// API routes
app.use('/api', sessionRequired);

app.get('/api/me', (req, res) => proxyGet(req, res, '/me'));

app.get('/api/top/tracks', (req, res) => {
  const { time_range = 'medium_term', limit = 50 } = req.query;
  return proxyGet(req, res, '/me/top/tracks', { time_range, limit });
});

app.get('/api/top/artists', (req, res) => {
  const { time_range = 'medium_term', limit = 50 } = req.query;
  return proxyGet(req, res, '/me/top/artists', { time_range, limit });
});

app.get('/api/recently-played', (req, res) => {
  const { limit = 50 } = req.query;
  return proxyGet(req, res, '/me/player/recently-played', { limit });
});

app.get('/api/playlists', (req, res) => {
  const { limit = 50 } = req.query;
  return proxyGet(req, res, '/me/playlists', { limit });
});

app.get('/api/saved-tracks', (req, res) => {
  const { limit = 50 } = req.query;
  return proxyGet(req, res, '/me/tracks', { limit });
});

app.get('/api/saved-albums', (req, res) => {
  const { limit = 50 } = req.query;
  return proxyGet(req, res, '/me/albums', { limit });
});

app.get('/api/followed-artists', async (req, res) => {
  // followed artists uses different paging via next cursors; fetch first page only
  try {
    const accessToken = await ensureAccessToken(req.sessionId);
    const data = await spotifyGet('/me/following', accessToken, { type: 'artist', limit: 50 });
    return res.json(data);
  } catch (e) {
    const status = e.response?.status || 500;
    const data = e.response?.data || { error: e.message };
    return res.status(status).json(data);
  }
});

app.get('/api/currently-playing', (req, res) => proxyGet(req, res, '/me/player/currently-playing'));
app.get('/api/playback-state', (req, res) => proxyGet(req, res, '/me/player'));

app.get('/api/audio-features', (req, res) => {
  const { ids } = req.query; // comma-separated
  if (!ids) return res.status(400).json({ error: 'ids is required' });
  return proxyGet(req, res, '/audio-features', { ids });
});

app.get('/api/artist/:id', (req, res) => {
  return proxyGet(req, res, `/artists/${req.params.id}`);
});

app.get('/api/artist/:id/top-tracks', (req, res) => {
  return proxyGet(req, res, `/artists/${req.params.id}/top-tracks`, { market: 'US' });
});

app.get('/api/genres', async (req, res) => {
  try {
    const accessToken = await ensureAccessToken(req.sessionId);
    const ranges = ['short_term', 'medium_term', 'long_term'];
    const genreCounts = new Map();
    for (const r of ranges) {
      const artists = await spotifyGet('/me/top/artists', accessToken, { time_range: r, limit: 50 });
      for (const a of artists.items || []) {
        for (const g of a.genres || []) {
          genreCounts.set(g, (genreCounts.get(g) || 0) + 1);
        }
      }
    }
    const genres = Array.from(genreCounts.entries())
      .map(([genre, count]) => ({ genre, count }))
      .sort((a, b) => b.count - a.count);
    return res.json({ genres });
  } catch (e) {
    const status = e.response?.status || 500;
    const data = e.response?.data || { error: e.message };
    return res.status(status).json(data);
  }
});

app.get('/api/summary', async (req, res) => {
  try {
    const accessToken = await ensureAccessToken(req.sessionId);
    const [me, topTracks, topArtists, recently, savedAlbums, playlists, currentlyPlaying] = await Promise.all([
      spotifyGet('/me', accessToken),
      spotifyGet('/me/top/tracks', accessToken, { time_range: 'medium_term', limit: 10 }),
      spotifyGet('/me/top/artists', accessToken, { time_range: 'medium_term', limit: 10 }),
      spotifyGet('/me/player/recently-played', accessToken, { limit: 20 }),
      spotifyGet('/me/albums', accessToken, { limit: 10 }),
      spotifyGet('/me/playlists', accessToken, { limit: 10 }),
      spotifyGet('/me/player/currently-playing', accessToken).catch(() => null),
    ]);

    // Aggregate listen counts by day from recently played
    const byDay = new Map();
    for (const item of recently.items || []) {
      const d = new Date(item.played_at);
      const key = d.toISOString().slice(0, 10);
      byDay.set(key, (byDay.get(key) || 0) + 1);
    }
    const listeningTimeline = Array.from(byDay.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, plays]) => ({ date, plays }));

    // Top genres from top artists
    const genreCounts = new Map();
    for (const a of topArtists.items || []) {
      for (const g of a.genres || []) {
        genreCounts.set(g, (genreCounts.get(g) || 0) + 1);
      }
    }
    const topGenres = Array.from(genreCounts.entries())
      .map(([genre, count]) => ({ genre, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    return res.json({ me, topTracks, topArtists, listeningTimeline, topGenres, savedAlbums, playlists, currentlyPlaying });
  } catch (e) {
    const status = e.response?.status || 500;
    const data = e.response?.data || { error: e.message };
    return res.status(status).json(data);
  }
});

app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
  console.log('Ensure your Spotify app has redirect URI:', REDIRECT_URI);
});
