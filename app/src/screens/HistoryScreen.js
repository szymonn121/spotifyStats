import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchSummary } from '../api';
import { Screen, Card, H1, H2, Muted, Loading } from '../components/UI';
import { colors, spacing } from '../theme';

export default function HistoryScreen() {
  const { data, isLoading, error } = useQuery({ 
    queryKey: ['summary'], 
    queryFn: fetchSummary 
  });

  if (isLoading) return <Screen><Loading text="Loading history" /></Screen>;
  if (error) return <Screen><Card><H1>Error</H1><Muted>{String(error)}</Muted></Card></Screen>;

  const listeningTimeline = data?.listeningTimeline || [];
  const totalPlays = listeningTimeline.reduce((sum, item) => sum + item.plays, 0);
  const avgPlays = listeningTimeline.length > 0 ? Math.round(totalPlays / listeningTimeline.length) : 0;

  return (
    <Screen>
      <Card>
        <H1>Listening History</H1>
        <Muted style={{ marginTop: spacing(0.5) }}>Complete activity timeline</Muted>
        <View style={{ flexDirection: 'row', gap: spacing(2), marginTop: spacing(2) }}>
          <View style={{ flex: 1, backgroundColor: colors.primary, padding: spacing(2), borderRadius: 12 }}>
            <Text style={{ color: '#fff', fontSize: 28, fontWeight: '800' }}>{totalPlays}</Text>
            <Text style={{ color: '#fff', fontSize: 12, opacity: 0.9, marginTop: 4 }}>Total Plays</Text>
          </View>
          <View style={{ flex: 1, backgroundColor: colors.secondary, padding: spacing(2), borderRadius: 12 }}>
            <Text style={{ color: '#fff', fontSize: 28, fontWeight: '800' }}>{avgPlays}</Text>
            <Text style={{ color: '#fff', fontSize: 12, opacity: 0.9, marginTop: 4 }}>Avg Per Day</Text>
          </View>
          <View style={{ flex: 1, backgroundColor: colors.accent, padding: spacing(2), borderRadius: 12 }}>
            <Text style={{ color: '#fff', fontSize: 28, fontWeight: '800' }}>{listeningTimeline.length}</Text>
            <Text style={{ color: '#fff', fontSize: 12, opacity: 0.9, marginTop: 4 }}>Days Tracked</Text>
          </View>
        </View>
      </Card>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing(4) }}>
        {listeningTimeline.slice().reverse().map((item, idx) => {
          const maxPlays = Math.max(...listeningTimeline.map(t => t.plays));
          const widthPercent = (item.plays / maxPlays) * 100;
          const date = new Date(item.date);
          const dateLabel = date.toLocaleDateString('en-US', { 
            weekday: 'short', 
            month: 'short', 
            day: 'numeric',
            year: 'numeric'
          });
          
          return (
            <Card key={item.date}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing(1) }}>
                <View>
                  <Text style={{ color: colors.text, fontSize: 15, fontWeight: '700' }}>{dateLabel}</Text>
                  <Muted style={{ fontSize: 11, marginTop: 2 }}>
                    {idx === 0 ? 'Most recent' : `${idx + 1} days ago`}
                  </Muted>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={{ color: colors.primary, fontSize: 24, fontWeight: '800' }}>{item.plays}</Text>
                  <Muted style={{ fontSize: 11 }}>plays</Muted>
                </View>
              </View>
              <View style={{ 
                height: 16, 
                backgroundColor: colors.border, 
                borderRadius: 8, 
                overflow: 'hidden',
                marginTop: spacing(1)
              }}>
                <View style={{ 
                  height: '100%', 
                  width: `${widthPercent}%`,
                  backgroundColor: widthPercent > 80 ? colors.primary : widthPercent > 50 ? colors.secondary : colors.accent,
                  borderRadius: 8,
                }} />
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing(0.5) }}>
                <Muted style={{ fontSize: 10 }}>Activity level</Muted>
                <Muted style={{ fontSize: 10 }}>
                  {widthPercent > 80 ? 'High' : widthPercent > 50 ? 'Medium' : 'Low'}
                </Muted>
              </View>
            </Card>
          );
        })}
      </ScrollView>
    </Screen>
  );
}
