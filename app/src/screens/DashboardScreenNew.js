import React from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import { fetchSummary, fetchAudioFeatures } from '../api';
import { Screen, Card, H1, H2, Muted, Loading } from '../components/UI';
import { colors, spacing } from '../theme';
import { VictoryBar, VictoryChart, VictoryTheme, VictoryAxis } from 'victory-native';

export default function DashboardScreen() {
  const navigation = useNavigation();
  const { data, isLoading, error, refetch } = useQuery({ 
    queryKey: ['summary'], 
    queryFn: fetchSummary,
    refetchInterval: 10000
  });
  const [features, setFeatures] = React.useState(null);
  
  React.useEffect(() => {
    (async () => {
      if (!data?.topTracks?.items?.length) return;
      const ids = data.topTracks.items.map(t => t.id).slice(0, 50).join(',');
      try {
        const af = await fetchAudioFeatures(ids);
        setFeatures(af?.audio_features?.filter(Boolean));
      } catch(e) {}
    })();
  }, [data]);

  if (isLoading) return <Screen><Loading text="Loading dashboard" /></Screen>;
  if (error) return <Screen><Card><H1>Error loading data</H1><Muted>{error?.message || String(error)}</Muted><Muted style={{marginTop:8}}>Make sure backend is running on http://localhost:4000</Muted></Card></Screen>;

  const { me, topTracks, topArtists, listeningTimeline, topGenres, savedAlbums, playlists } = data || {};

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing(4) }}>
        <Card>
          <H1>Welcome back, {me?.display_name?.split(' ')[0] || me?.id}</H1>
          <Muted>{me?.email}</Muted>
          <View style={{ marginTop: spacing(2), flexDirection: 'row', gap: spacing(2) }}>
            <View style={{ backgroundColor: colors.primary, paddingHorizontal: spacing(1.5), paddingVertical: spacing(0.5), borderRadius: 8 }}>
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 12 }}>{me?.product?.toUpperCase()}</Text>
            </View>
            <View style={{ backgroundColor: colors.secondary, paddingHorizontal: spacing(1.5), paddingVertical: spacing(0.5), borderRadius: 8 }}>
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 12 }}>{me?.followers?.total || 0} Followers</Text>
            </View>
          </View>
        </Card>

        <Card>
          <H2>Now Playing</H2>
          <Muted style={{ marginTop: spacing(0.5) }}>Your current playback</Muted>
          {(() => {
            const current = data?.currentlyPlaying;
            if (!current?.is_playing) {
              return <Muted style={{ marginTop: spacing(2), textAlign: 'center' }}>No active playback</Muted>;
            }
            return (
              <View style={{ marginTop: spacing(2), flexDirection: 'row', alignItems: 'center' }}>
                {current.item?.album?.images?.[0]?.url && (
                  <Image source={{ uri: current.item.album.images[0].url }} style={{ width: 80, height: 80, borderRadius: 12, marginRight: spacing(2) }} />
                )}
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.text, fontWeight: '700', fontSize: 16 }} numberOfLines={1}>{current.item?.name}</Text>
                  <Muted numberOfLines={1} style={{ marginTop: spacing(0.5) }}>{current.item?.artists?.map(a => a.name).join(', ')}</Muted>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: spacing(1), gap: spacing(1) }}>
                    <View style={{ backgroundColor: colors.primary, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}>
                      <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>PLAYING</Text>
                    </View>
                    {current.device?.name && (
                      <View style={{ backgroundColor: colors.border, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}>
                        <Text style={{ color: colors.textMuted, fontSize: 10, fontWeight: '600' }}>{current.device.name}</Text>
                      </View>
                    )}
                  </View>
                </View>
              </View>
            );
          })()}
        </Card>

        <Card pressable onPress={() => navigation.navigate('History')}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View>
              <H2>Listening Activity</H2>
              <Muted style={{ marginTop: spacing(0.5) }}>Your plays over the last {listeningTimeline?.length || 0} days</Muted>
            </View>
            <Text style={{ color: colors.primary, fontSize: 24 }}>→</Text>
          </View>
          <View style={{ marginTop: spacing(2) }}>
            {(listeningTimeline || []).slice(-5).map((item, idx) => {
              const maxPlays = Math.max(...(listeningTimeline || []).map(t => t.plays));
              const widthPercent = (item.plays / maxPlays) * 100;
              const date = new Date(item.date);
              const dateLabel = `${date.getMonth() + 1}/${date.getDate()}`;
              
              return (
                <View key={item.date} style={{ marginBottom: spacing(1.5) }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing(0.5) }}>
                    <Text style={{ color: colors.text, fontSize: 12, fontWeight: '600' }}>{dateLabel}</Text>
                    <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '700' }}>{item.plays} plays</Text>
                  </View>
                  <View style={{ 
                    height: 12, 
                    backgroundColor: colors.border, 
                    borderRadius: 6, 
                    overflow: 'hidden' 
                  }}>
                    <View style={{ 
                      height: '100%', 
                      width: `${widthPercent}%`,
                      backgroundColor: colors.primary,
                      borderRadius: 6,
                    }} />
                  </View>
                </View>
              );
            })}
          </View>
        </Card>

        {savedAlbums?.items?.length > 0 && (
          <Card>
            <H2>Favorite Albums</H2>
            <Muted style={{ marginTop: spacing(0.5) }}>{savedAlbums.items.length} albums in your library</Muted>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: spacing(2), marginHorizontal: -spacing(1) }}>
              {savedAlbums.items.slice(0, 10).map((item) => (
                <View key={item.album.id} style={{ width: 140, marginHorizontal: spacing(1) }}>
                  {item.album.images?.[0]?.url && (
                    <Image source={{ uri: item.album.images[0].url }} style={{ width: 140, height: 140, borderRadius: 12 }} />
                  )}
                  <Text numberOfLines={1} style={{ color: colors.text, fontWeight: '600', marginTop: spacing(1), fontSize: 13 }}>{item.album.name}</Text>
                  <Muted numberOfLines={1} style={{ fontSize: 11 }}>{item.album.artists.map(a => a.name).join(', ')}</Muted>
                </View>
              ))}
            </ScrollView>
          </Card>
        )}

        {playlists?.items?.length > 0 && (
          <Card>
            <H2>Your Playlists</H2>
            <Muted style={{ marginTop: spacing(0.5) }}>{playlists.items.length} playlists</Muted>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: spacing(2), marginHorizontal: -spacing(1) }}>
              {playlists.items.slice(0, 10).map((pl) => (
                <View key={pl.id} style={{ width: 140, marginHorizontal: spacing(1) }}>
                  {pl.images?.[0]?.url && (
                    <Image source={{ uri: pl.images[0].url }} style={{ width: 140, height: 140, borderRadius: 12 }} />
                  )}
                  <Text numberOfLines={1} style={{ color: colors.text, fontWeight: '600', marginTop: spacing(1), fontSize: 13 }}>{pl.name}</Text>
                  <Muted numberOfLines={1} style={{ fontSize: 11 }}>{pl.tracks?.total || 0} tracks</Muted>
                </View>
              ))}
            </ScrollView>
          </Card>
        )}

        <Card>
          <H2>Top Tracks</H2>
          <Muted style={{ marginTop: spacing(0.5) }}>Your most played songs</Muted>
          {(topTracks?.items || []).slice(0, 5).map((t, idx) => (
            <View key={t.id} style={{ marginTop: spacing(2), flexDirection: 'row', alignItems: 'center' }}>
              <Text style={{ color: colors.primary, fontWeight: '800', fontSize: 24, width: 32 }}>{idx + 1}</Text>
              {t.album?.images?.[0]?.url && (
                <Image source={{ uri: t.album.images[0].url }} style={{ width: 50, height: 50, borderRadius: 8, marginHorizontal: spacing(1.5) }} />
              )}
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontWeight: '600', fontSize: 14 }} numberOfLines={1}>{t.name}</Text>
                <Muted numberOfLines={1}>{t.artists.map(a=>a.name).join(', ')}</Muted>
              </View>
            </View>
          ))}
        </Card>

        <Card>
          <H2>Top Artists</H2>
          <Muted style={{ marginTop: spacing(0.5) }}>Your favorite musicians</Muted>
          {(topArtists?.items || []).slice(0, 5).map((a, idx) => (
            <View key={a.id} style={{ marginTop: spacing(2), flexDirection: 'row', alignItems: 'center' }}>
              <Text style={{ color: colors.secondary, fontWeight: '800', fontSize: 24, width: 32 }}>{idx + 1}</Text>
              {a.images?.[0]?.url && (
                <Image source={{ uri: a.images[0].url }} style={{ width: 50, height: 50, borderRadius: 25, marginHorizontal: spacing(1.5) }} />
              )}
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontWeight: '600', fontSize: 14 }} numberOfLines={1}>{a.name}</Text>
                <Muted numberOfLines={1}>{(a.genres || []).slice(0,2).join(' • ')}</Muted>
              </View>
            </View>
          ))}
        </Card>

        {features && (
          <Card>
            <H2>Audio Features</H2>
            <Muted style={{ marginTop: spacing(0.5) }}>Average of your top tracks</Muted>
            {(() => {
              const avg = (k) => features.reduce((s,x)=> s + (x?.[k] ?? 0), 0) / features.length;
              const metrics = [
                { k: 'Danceability', v: avg('danceability') },
                { k: 'Energy', v: avg('energy') },
                { k: 'Valence', v: avg('valence') },
                { k: 'Acousticness', v: avg('acousticness') },
              ];
              return (
                <View style={{ height: 220, marginTop: spacing(1) }}>
                  <VictoryChart theme={VictoryTheme.material} domainPadding={20}>
                    <VictoryAxis style={{ tickLabels: { fill: colors.text, fontSize: 11 } }} />
                    <VictoryAxis dependentAxis tickFormat={(t)=> `${Math.round(t*100)}%` } style={{ tickLabels: { fill: colors.text, fontSize: 10 } }} />
                    <VictoryBar data={metrics} x="k" y="v" style={{ data: { fill: colors.accent } }} cornerRadius={{ top: 6 }} />
                  </VictoryChart>
                </View>
              );
            })()}
          </Card>
        )}
      </ScrollView>
    </Screen>
  );
}
