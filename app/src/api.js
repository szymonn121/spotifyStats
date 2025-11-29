import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { Platform } from 'react-native';

const BASE_URL = Platform.OS === 'web' ? 'http://127.0.0.1:4000' : 'http://localhost:4000';

export async function getSessionId() {
  return AsyncStorage.getItem('sessionId');
}

export async function setSessionId(id) {
  return AsyncStorage.setItem('sessionId', id);
}

async function authed() {
  const sessionId = await getSessionId();
  console.log('[API] Session ID:', sessionId ? sessionId.slice(0, 8) + '...' : 'NONE');
  const client = axios.create({ baseURL: `${BASE_URL}/api` });
  client.interceptors.request.use((config) => {
    config.headers['x-session-id'] = sessionId;
    console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  });
  client.interceptors.response.use(
    (response) => {
      console.log(`[API] ✓ ${response.config.url}`);
      return response;
    },
    (error) => {
      console.error(`[API] ✗ ${error.config?.url}:`, error.message);
      if (error.response) {
        console.error('[API] Status:', error.response.status);
        console.error('[API] Data:', error.response.data);
      }
      return Promise.reject(error);
    }
  );
  return client;
}

export async function fetchSummary() {
  const c = await authed();
  const { data } = await c.get('/summary');
  return data;
}

export async function fetchMe() {
  const c = await authed();
  const { data } = await c.get('/me');
  return data;
}

export async function fetchTop(type = 'tracks', timeRange = 'medium_term', limit = 50) {
  const c = await authed();
  const { data } = await c.get(`/top/${type}`, { params: { time_range: timeRange, limit } });
  return data;
}

export async function fetchRecentlyPlayed(limit = 50) {
  const c = await authed();
  const { data } = await c.get('/recently-played', { params: { limit } });
  return data;
}

export async function fetchPlaylists(limit = 50) {
  const c = await authed();
  const { data } = await c.get('/playlists', { params: { limit } });
  return data;
}

export async function fetchSavedTracks(limit = 50) {
  const c = await authed();
  const { data } = await c.get('/saved-tracks', { params: { limit } });
  return data;
}

export async function fetchSavedAlbums(limit = 50) {
  const c = await authed();
  const { data } = await c.get('/saved-albums', { params: { limit } });
  return data;
}

export async function fetchArtistDetails(artistId) {
  const c = await authed();
  const { data } = await c.get(`/artist/${artistId}`);
  return data;
}

export async function fetchArtistTopTracks(artistId) {
  const c = await authed();
  const { data } = await c.get(`/artist/${artistId}/top-tracks`);
  return data;
}

export async function fetchFollowedArtists() {
  const c = await authed();
  const { data } = await c.get('/followed-artists');
  return data;
}

export async function fetchPlaybackState() {
  const c = await authed();
  const { data } = await c.get('/playback-state');
  return data;
}

export async function fetchCurrentlyPlaying() {
  const c = await authed();
  const { data } = await c.get('/currently-playing');
  return data;
}

export async function fetchGenres() {
  const c = await authed();
  const { data } = await c.get('/genres');
  return data;
}

export async function fetchAudioFeatures(idsCsv) {
  const c = await authed();
  const { data } = await c.get('/audio-features', { params: { ids: idsCsv } });
  return data;
}

export const loginUrl = `${BASE_URL}/auth/login`;
