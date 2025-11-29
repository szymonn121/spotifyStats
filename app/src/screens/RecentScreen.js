import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchRecentlyPlayed } from '../api';
import { Screen, Card, H1, Muted, Loading } from '../components/UI';
import { colors, spacing } from '../theme';

function timeAgo(ts) {
  const d = new Date(ts);
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return `${Math.floor(diff)}s ago`;
  if (diff < 3600) return `${Math.floor(diff/60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff/3600)}h ago`;
  return `${Math.floor(diff/86400)}d ago`;
}

export default function RecentScreen() {
  const { data, isLoading, error } = useQuery({ queryKey: ['recent'], queryFn: () => fetchRecentlyPlayed(50) });

  if (isLoading) return <Screen><Loading text="Loading history" /></Screen>;
  if (error) return <Screen><Card><H1>Error</H1><Muted>{String(error)}</Muted></Card></Screen>;

  return (
    <Screen>
      <ScrollView>
        <Card>
          <H1>Recently Played</H1>
        </Card>
        {(data?.items || []).map((item) => (
          <Card key={item.played_at + (item.track?.id || Math.random())}>
            <Text style={{ color: colors.text, fontWeight: '700' }}>{item.track?.name}</Text>
            <Muted>{(item.track?.artists || []).map(a => a.name).join(', ')}</Muted>
            <Muted style={{ marginTop: spacing(0.5) }}>{timeAgo(item.played_at)}</Muted>
          </Card>
        ))}
      </ScrollView>
    </Screen>
  );
}
