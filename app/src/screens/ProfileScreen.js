import React from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchMe, fetchPlaybackState, fetchFollowedArtists, fetchSavedTracks, setSessionId } from '../api';
import { Screen, Card, H1, H2, Muted, Loading, Button } from '../components/UI';
import { colors, spacing } from '../theme';

export default function ProfileScreen() {
  const me = useQuery({ queryKey: ['me'], queryFn: fetchMe });
  const playback = useQuery({ queryKey: ['playback'], queryFn: fetchPlaybackState });
  const followed = useQuery({ queryKey: ['followed-artists'], queryFn: fetchFollowedArtists });
  const saved = useQuery({ queryKey: ['saved-tracks'], queryFn: () => fetchSavedTracks(50) });

  const handleLogout = async () => {
    if (typeof window !== 'undefined' && window.confirm) {
      if (!window.confirm('Sign out of Spotify?')) return;
    }
    await setSessionId('');
    window.location.reload();
  };

  if (me.isLoading) return <Screen><Loading text="Loading profile" /></Screen>;

  return (
    <Screen>
      <ScrollView>
        <Card>
          <H1>Profile</H1>
          <Text style={{ color: colors.text, fontWeight: '700', marginTop: spacing(1) }}>{me.data?.display_name || me.data?.id}</Text>
          <Muted>{me.data?.email}</Muted>
          <Muted>{me.data?.product?.toUpperCase()}</Muted>
          <Button
            title="Sign Out"
            onPress={handleLogout}
            style={{ marginTop: spacing(2), backgroundColor: colors.danger }}
          />
        </Card>

        <Card>
          <H2>Playback</H2>
          {playback.isLoading && <Loading text="Loading playback" />}
          {playback.data && (
            <>
              <Text style={{ color: colors.text }}>Device: {playback.data?.device?.name || 'N/A'}</Text>
              <Muted>Shuffle: {playback.data?.shuffle_state ? 'On' : 'Off'} • Repeat: {playback.data?.repeat_state}</Muted>
              <Muted>Volume: {playback.data?.device?.volume_percent ?? '-'}%</Muted>
            </>
          )}
        </Card>

        <Card>
          <H2>Library & Following</H2>
          {followed.isLoading || saved.isLoading ? (
            <Loading text="Loading library" />
          ) : (
            <>
              <Text style={{ color: colors.text }}>Followed Artists: {followed.data?.artists?.items?.length ?? 0}+</Text>
              <Text style={{ color: colors.text }}>Saved Tracks (first page): {saved.data?.items?.length ?? 0}</Text>
              <Muted>Tip: Only first page shown for speed.</Muted>
            </>
          )}
        </Card>
      </ScrollView>
    </Screen>
  );
}
