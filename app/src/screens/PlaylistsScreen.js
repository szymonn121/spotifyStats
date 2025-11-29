import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchPlaylists } from '../api';
import { Screen, Card, H1, Muted, Loading } from '../components/UI';
import { colors } from '../theme';

export default function PlaylistsScreen() {
  const { data, isLoading, error } = useQuery({ queryKey: ['playlists'], queryFn: () => fetchPlaylists(50) });

  if (isLoading) return <Screen><Loading text="Loading playlists" /></Screen>;
  if (error) return <Screen><Card><H1>Error</H1><Muted>{String(error)}</Muted></Card></Screen>;

  return (
    <Screen>
      <ScrollView>
        <Card>
          <H1>Your Playlists</H1>
          <Muted>{data?.items?.length || 0} playlists</Muted>
        </Card>
        {(data?.items || []).map((pl) => (
          <Card key={pl.id}>
            <Text style={{ color: colors.text, fontWeight: '700' }}>{pl.name}</Text>
            <Muted>{pl.tracks?.total || 0} tracks • {pl.owner?.display_name}</Muted>
            <Muted>{pl.collaborative ? 'Collaborative' : (pl.public ? 'Public' : 'Private')}</Muted>
          </Card>
        ))}
      </ScrollView>
    </Screen>
  );
}
