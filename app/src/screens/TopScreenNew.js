import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchTop, fetchSummary, fetchRecentlyPlayed } from '../api';
import { Screen, Card, H1, H2, Muted, Loading } from '../components/UI';
import { colors, spacing } from '../theme';

const timeRanges = [
  { key: 'short_term', label: '4 Weeks' },
  { key: 'medium_term', label: '6 Months' },
  { key: 'long_term', label: 'All Time' },
];

export default function TopScreen() {
  const [tab, setTab] = React.useState('tracks');
  const [range, setRange] = React.useState('medium_term');
  const [menuOpen, setMenuOpen] = React.useState(false);
  const menuRef = React.useRef(null);
  const [menuWidth, setMenuWidth] = React.useState(160);

  const { data, isLoading, error } = useQuery({
    queryKey: ['top', tab, range],
    queryFn: async () => {
      if (tab === 'genres') return fetchSummary();
      if (tab === 'albums') {
        const recent = await fetchRecentlyPlayed(50);
        const counts = new Map();
        for (const item of recent.items || []) {
          const track = item.track;
          const album = track?.album;
          if (!album?.id) continue;
          const current = counts.get(album.id) || {
            id: album.id,
            name: album.name,
            images: album.images,
            artists: album.artists,
            count: 0,
          };
          current.count += 1;
          counts.set(album.id, current);
        }
        const items = Array.from(counts.values()).sort((a, b) => b.count - a.count);
        return { items };
      }
      return fetchTop(tab, range, 50);
    },
    enabled: tab !== 'genres' || range === 'medium_term',
  });

  return (
    <Screen>
      <Card style={{ overflow: 'visible' }}>
        <H1>Top {tab === 'tracks' ? 'Tracks' : tab === 'artists' ? 'Artists' : tab === 'albums' ? 'Albums' : 'Genres'}</H1>

        <View style={{ marginTop: spacing(1) }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing(0.75), justifyContent: 'center' }}>
            {[{ key: 'tracks', label: 'Tracks' }, { key: 'artists', label: 'Artists' }, { key: 'albums', label: 'Albums' }, { key: 'genres', label: 'Genres' }].map((b) => (
              <TouchableOpacity
                key={b.key}
                onPress={() => setTab(b.key)}
                style={{
                  backgroundColor: tab === b.key ? colors.primary : colors.card,
                  borderWidth: 1,
                  borderColor: colors.border,
                  paddingHorizontal: spacing(1.5),
                  paddingVertical: 8,
                  borderRadius: 999,
                  minWidth: 90,
                  alignItems: 'center'
                }}
              >
                <Text style={{ color: colors.text, fontWeight: '700', fontSize: 12 }}>{b.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {tab !== 'genres' && tab !== 'albums' && (
            <View style={{ flexDirection: 'row', gap: spacing(0.75), marginTop: spacing(1), flexWrap: 'wrap', justifyContent: 'center' }}>
              {timeRanges.map((r) => (
                <TouchableOpacity
                  key={r.key}
                  onPress={() => setRange(r.key)}
                  style={{
                    paddingVertical: 6,
                    paddingHorizontal: 12,
                    borderRadius: 999,
                    borderWidth: 1,
                    borderColor: colors.border,
                    backgroundColor: range === r.key ? colors.secondary : 'transparent',
                  }}
                >
                  <Text style={{ color: colors.text, fontWeight: '600', fontSize: 12 }}>{r.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </Card>

      {isLoading && <Loading text="Loading top" />}
      {error && (
        <Card>
          <H2>Error loading top</H2>
          <Muted>{String(error)}</Muted>
        </Card>
      )}

      {tab === 'genres' && data?.topGenres ? (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing(4) }}>
          {(data.topGenres || []).slice(0, 20).map((g, idx) => (
            <Card key={g.genre}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text
                  style={{
                    color:
                      ['#1ed760', '#5b8ff9', '#c77dff', '#ff5757', '#ffd60a', '#00d4aa', '#ff6b6b', '#3a7bd5', '#9d4edd', '#ffb700'][idx] || colors.primary,
                    fontWeight: '800',
                    fontSize: 28,
                    width: 40,
                  }}
                >
                  {idx + 1}
                </Text>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.text, fontWeight: '700', fontSize: 15 }}>{g.genre}</Text>
                  <View
                    style={{ height: 8, backgroundColor: colors.border, borderRadius: 4, marginTop: spacing(1), overflow: 'hidden' }}
                  >
                    <View
                      style={{
                        height: '100%',
                        backgroundColor:
                          ['#1ed760', '#5b8ff9', '#c77dff', '#ff5757', '#ffd60a', '#00d4aa', '#ff6b6b', '#3a7bd5', '#9d4edd', '#ffb700'][idx] || colors.primary,
                        width: `${(g.count / (data.topGenres[0]?.count || 1)) * 100}%`,
                      }}
                    />
                  </View>
                  <Muted style={{ fontSize: 11, marginTop: spacing(0.5) }}>{g.count} tracks</Muted>
                </View>
              </View>
            </Card>
          ))}
        </ScrollView>
      ) : (
        <>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing(4) }}>
            {(data?.items || []).map((item, idx) => (
              <Card key={item.id}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={{ color: idx < 3 ? colors.primary : colors.text, fontWeight: '800', fontSize: 28, width: 40 }}>
                    {idx + 1}
                  </Text>

                  {tab === 'tracks' && item.album?.images?.[0]?.url && (
                    <Image source={{ uri: item.album.images[0].url }} style={{ width: 60, height: 60, borderRadius: 8, marginRight: spacing(1.5) }} />
                  )}

                  {tab === 'artists' && item.images?.[0]?.url && (
                    <Image source={{ uri: item.images[0].url }} style={{ width: 60, height: 60, borderRadius: 30, marginRight: spacing(1.5) }} />
                  )}
                  {tab === 'albums' && item.images?.[0]?.url && (
                    <Image source={{ uri: item.images[0].url }} style={{ width: 60, height: 60, borderRadius: 8, marginRight: spacing(1.5) }} />
                  )}

                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.text, fontWeight: '700', fontSize: 15 }} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <Muted numberOfLines={1} style={{ marginTop: spacing(0.5) }}>
                      {tab === 'tracks' && item.artists
                        ? item.artists.map((a) => a.name).join(', ')
                        : tab === 'artists'
                        ? (item.genres || []).slice(0, 3).join(' • ') || 'No genres listed'
                        : tab === 'albums' && item.artists
                        ? item.artists.map((a) => a.name).join(', ')
                        : ''}
                    </Muted>
                    {tab === 'albums' && (
                      <View
                        style={{ backgroundColor: colors.secondary, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, marginTop: spacing(0.5), alignSelf: 'flex-start' }}
                      >
                        <Text style={{ color: '#fff', fontSize: 10, fontWeight: '600' }}>{item.count} plays in recent history</Text>
                      </View>
                    )}
                    {tab === 'artists' && item.followers && (
                      <View
                        style={{ backgroundColor: colors.secondary, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, marginTop: spacing(0.5), alignSelf: 'flex-start' }}
                      >
                        <Text style={{ color: '#fff', fontSize: 10, fontWeight: '600' }}>{item.followers.total.toLocaleString()} followers</Text>
                      </View>
                    )}
                  </View>
                </View>
              </Card>
            ))}
          </ScrollView>
        </>
      )}
    </Screen>
  );
}
