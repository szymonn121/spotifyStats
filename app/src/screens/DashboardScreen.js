import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchSummary, fetchAudioFeatures } from '../api';
import { Screen, Card, H1, H2, Muted, Loading } from '../components/UI';
import { colors, spacing } from '../theme';
import { VictoryBar, VictoryChart, VictoryTheme, VictoryPie, VictoryAxis } from 'victory-native';

export default function DashboardScreen() {
  const { data, isLoading, error } = useQuery({ queryKey: ['summary'], queryFn: fetchSummary });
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

  const { me, topTracks, topArtists, listeningTimeline, topGenres } = data || {};

  return (
    <Screen>
      <ScrollView>
        <Card>
          <H1>Welcome, {me?.display_name || me?.id}</H1>
          <Muted>{me?.email}</Muted>
        </Card>

        <Card>
          <H2>Listening Over Time</H2>
          <View style={{ height: 220, marginTop: spacing(1) }}>
            <VictoryChart theme={VictoryTheme.material} domainPadding={10}>
              <VictoryAxis tickFormat={(t) => String(t).slice(5)} style={{ tickLabels: { fill: colors.text } }} />
              <VictoryAxis dependentAxis style={{ tickLabels: { fill: colors.text } }} />
              <VictoryBar data={listeningTimeline} x="date" y="plays" style={{ data: { fill: colors.secondary } }} />
            </VictoryChart>
          </View>
        </Card>

        <Card>
          <H2>Top Genres</H2>
          <View style={{ height: 260, alignItems: 'center', justifyContent: 'center' }}>
            <VictoryPie
              colorScale="cool"
              data={(topGenres || []).map(g => ({ x: g.genre, y: g.count }))}
              labels={({ datum }) => `${datum.x}`}
              style={{ labels: { fill: colors.text, fontSize: 10 } }}
              innerRadius={60}
            />
          </View>
        </Card>

        {features && (
          <Card>
            <H2>Audio Features (Avg. Top Tracks)</H2>
            {(() => {
              const avg = (k) => features.reduce((s,x)=> s + (x?.[k] ?? 0), 0) / features.length;
              const metrics = [
                { k: 'danceability', v: avg('danceability') },
                { k: 'energy', v: avg('energy') },
                { k: 'valence', v: avg('valence') },
                { k: 'acousticness', v: avg('acousticness') },
                { k: 'instrumentalness', v: avg('instrumentalness') },
                { k: 'liveness', v: avg('liveness') },
                { k: 'speechiness', v: avg('speechiness') },
              ];
              return (
                <View style={{ height: 240, marginTop: spacing(1) }}>
                  <VictoryChart theme={VictoryTheme.material} domainPadding={12}>
                    <VictoryAxis style={{ tickLabels: { fill: colors.text, angle: -30, fontSize: 9 } }} />
                    <VictoryAxis dependentAxis tickFormat={(t)=> `${Math.round(t*100)}` } style={{ tickLabels: { fill: colors.text } }} />
                    <VictoryBar data={metrics} x="k" y="v" style={{ data: { fill: colors.yellow } }} />
                  </VictoryChart>
                </View>
              );
            })()}
          </Card>
        )}

        <Card>
          <H2>Top Tracks</H2>
          {(topTracks?.items || []).slice(0, 5).map((t, idx) => (
            <View key={t.id} style={{ marginTop: spacing(1) }}>
              <Text style={{ color: colors.text, fontWeight: '600' }}>{idx + 1}. {t.name}</Text>
              <Muted>{t.artists.map(a=>a.name).join(', ')}</Muted>
            </View>
          ))}
        </Card>

        <Card>
          <H2>Top Artists</H2>
          {(topArtists?.items || []).slice(0, 5).map((a, idx) => (
            <View key={a.id} style={{ marginTop: spacing(1) }}>
              <Text style={{ color: colors.text, fontWeight: '600' }}>{idx + 1}. {a.name}</Text>
              <Muted>{(a.genres || []).slice(0,3).join(' • ')}</Muted>
            </View>
          ))}
        </Card>
      </ScrollView>
    </Screen>
  );
}
