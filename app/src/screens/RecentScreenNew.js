import React from 'react';
import { View, Text, ScrollView, Image } from 'react-native';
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
      <Card>
        <H1>Recently Played</H1>
        <Muted style={{ marginTop: spacing(0.5) }}>{data?.items?.length || 0} tracks</Muted>
      </Card>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing(4) }}>
        {(data?.items || []).map((item) => (
          <Card key={item.played_at + (item.track?.id || Math.random())}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              {item.track?.album?.images?.[0]?.url && (
                <Image 
                  source={{ uri: item.track.album.images[0].url }} 
                  style={{ width: 60, height: 60, borderRadius: 8, marginRight: spacing(1.5) }} 
                />
              )}
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontWeight: '700', fontSize: 15 }} numberOfLines={1}>
                  {item.track?.name}
                </Text>
                <Muted numberOfLines={1} style={{ marginTop: spacing(0.5) }}>
                  {(item.track?.artists || []).map(a => a.name).join(', ')}
                </Muted>
                <View style={{ backgroundColor: colors.border, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, marginTop: spacing(0.5), alignSelf: 'flex-start' }}>
                  <Text style={{ color: colors.textMuted, fontSize: 11, fontWeight: '600' }}>
                    {timeAgo(item.played_at)}
                  </Text>
                </View>
              </View>
            </View>
          </Card>
        ))}
      </ScrollView>
    </Screen>
  );
}
