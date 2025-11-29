import React from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchPlaylists, fetchSavedAlbums } from '../api';
import { Screen, Card, H1, H2, Muted, Loading } from '../components/UI';
import { colors, spacing } from '../theme';

export default function PlaylistsScreen() {
  const [activeTab, setActiveTab] = React.useState('playlists');
  const { data: playlists, isLoading: loadingPl, error: errorPl } = useQuery({ 
    queryKey: ['playlists'], 
    queryFn: () => fetchPlaylists(50) 
  });
  const { data: albums, isLoading: loadingAl, error: errorAl } = useQuery({ 
    queryKey: ['savedAlbums'], 
    queryFn: () => fetchSavedAlbums(50) 
  });

  const isLoading = activeTab === 'playlists' ? loadingPl : loadingAl;
  const error = activeTab === 'playlists' ? errorPl : errorAl;

  if (isLoading) return <Screen><Loading text={`Loading ${activeTab}`} /></Screen>;
  if (error) return <Screen><Card><H1>Error</H1><Muted>{String(error)}</Muted></Card></Screen>;

  return (
    <Screen>
      <Card>
        <H1>Your Library</H1>
        <View style={{ flexDirection: 'row', gap: spacing(1), marginTop: spacing(2) }}>
          <TouchableOpacity 
            onPress={() => setActiveTab('playlists')}
            style={{ 
              flex: 1, 
              paddingVertical: spacing(1.5), 
              backgroundColor: activeTab === 'playlists' ? colors.primary : colors.border, 
              borderRadius: 12, 
              alignItems: 'center' 
            }}
          >
            <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>Playlists</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={() => setActiveTab('albums')}
            style={{ 
              flex: 1, 
              paddingVertical: spacing(1.5), 
              backgroundColor: activeTab === 'albums' ? colors.primary : colors.border, 
              borderRadius: 12, 
              alignItems: 'center' 
            }}
          >
            <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>Albums</Text>
          </TouchableOpacity>
        </View>
      </Card>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing(4) }}>
        {activeTab === 'playlists' && (
          <>
            {(playlists?.items || []).map((pl) => (
              <Card key={pl.id}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  {pl.images?.[0]?.url && (
                    <Image 
                      source={{ uri: pl.images[0].url }} 
                      style={{ width: 70, height: 70, borderRadius: 12, marginRight: spacing(2) }} 
                    />
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.text, fontWeight: '700', fontSize: 15 }} numberOfLines={1}>{pl.name}</Text>
                    <Muted style={{ marginTop: spacing(0.5) }}>{pl.tracks?.total || 0} tracks</Muted>
                    <Muted>{pl.owner?.display_name}</Muted>
                    <View style={{ flexDirection: 'row', gap: spacing(1), marginTop: spacing(0.5) }}>
                      {pl.collaborative && (
                        <View style={{ backgroundColor: colors.secondary, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 }}>
                          <Text style={{ color: '#fff', fontSize: 10, fontWeight: '600' }}>Collaborative</Text>
                        </View>
                      )}
                      <View style={{ backgroundColor: pl.public ? colors.accent : colors.border, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 }}>
                        <Text style={{ color: '#fff', fontSize: 10, fontWeight: '600' }}>{pl.public ? 'Public' : 'Private'}</Text>
                      </View>
                    </View>
                  </View>
                </View>
              </Card>
            ))}
          </>
        )}

        {activeTab === 'albums' && (
          <>
            {(albums?.items || []).map((item) => (
              <Card key={item.album.id}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  {item.album.images?.[0]?.url && (
                    <Image 
                      source={{ uri: item.album.images[0].url }} 
                      style={{ width: 70, height: 70, borderRadius: 12, marginRight: spacing(2) }} 
                    />
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.text, fontWeight: '700', fontSize: 15 }} numberOfLines={1}>{item.album.name}</Text>
                    <Muted style={{ marginTop: spacing(0.5) }}>{item.album.artists.map(a => a.name).join(', ')}</Muted>
                    <Muted>{item.album.release_date?.substring(0, 4)} • {item.album.total_tracks} tracks</Muted>
                    <View style={{ flexDirection: 'row', gap: spacing(1), marginTop: spacing(0.5) }}>
                      <View style={{ backgroundColor: colors.primary, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 }}>
                        <Text style={{ color: '#fff', fontSize: 10, fontWeight: '600' }}>{item.album.album_type?.toUpperCase()}</Text>
                      </View>
                    </View>
                  </View>
                </View>
              </Card>
            ))}
          </>
        )}
      </ScrollView>
    </Screen>
  );
}
