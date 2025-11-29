import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchTop } from '../api';
import { Screen, Card, H1, H2, Muted, Loading, Button } from '../components/UI';
import { colors, spacing } from '../theme';

const timeRanges = [
  { key: 'short_term', label: '4 Weeks' },
  { key: 'medium_term', label: '6 Months' },
  { key: 'long_term', label: 'All Time' },
];

export default function TopScreen() {
  const [tab, setTab] = React.useState('tracks');
  const [range, setRange] = React.useState('medium_term');
  const { data, isLoading, error } = useQuery({ queryKey: ['top', tab, range], queryFn: () => fetchTop(tab, range) });

  return (
    <Screen>
      <Card>
        <H1>Top {tab === 'tracks' ? 'Tracks' : 'Artists'}</H1>
        <View style={{ flexDirection: 'row', gap: spacing(1), marginTop: spacing(1) }}>
          <Button title="Tracks" onPress={() => setTab('tracks')} style={{ backgroundColor: tab==='tracks'?colors.primary:colors.card, borderWidth:1, borderColor: colors.border }} />
          <Button title="Artists" onPress={() => setTab('artists')} style={{ backgroundColor: tab==='artists'?colors.primary:colors.card, borderWidth:1, borderColor: colors.border }} />
        </View>
        <View style={{ flexDirection: 'row', gap: spacing(1), marginTop: spacing(1), flexWrap:'wrap' }}>
          {timeRanges.map(r => (
            <TouchableOpacity key={r.key} onPress={() => setRange(r.key)} style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: 999, borderWidth:1, borderColor: colors.border, backgroundColor: range===r.key? colors.secondary: 'transparent' }}>
              <Text style={{ color: colors.text }}>{r.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </Card>
      {isLoading && <Loading text="Loading top" />}
      {error && <Card><H2>Error loading top</H2><Muted>{String(error)}</Muted></Card>}
      <ScrollView>
        {(data?.items || []).map((item, idx) => (
          <Card key={item.id}>
            <Text style={{ color: colors.text, fontWeight: '700' }}>{idx + 1}. {tab==='tracks' ? item.name : item.name}</Text>
            <Muted>{tab==='tracks' ? item.artists.map(a=>a.name).join(', ') : (item.genres||[]).slice(0,3).join(' • ')}</Muted>
          </Card>
        ))}
      </ScrollView>
    </Screen>
  );
}
