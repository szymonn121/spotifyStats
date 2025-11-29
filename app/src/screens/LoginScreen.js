import React from 'react';
import { View, Text, Platform, TextInput } from 'react-native';
import { WebView } from 'react-native-webview';
import { colors, spacing } from '../theme';
import { setSessionId, loginUrl } from '../api';
import { Card, H1, Muted, Button } from '../components/UI';

export default function LoginScreen({ onLoggedIn }) {
  const [showWeb, setShowWeb] = React.useState(true);
  const bcRef = React.useRef(null);
  const popupRef = React.useRef(null);
  const pollRef = React.useRef(null);
  const [manualSession, setManualSession] = React.useState('');

  const handleSession = async (sid) => {
    await setSessionId(sid);
    onLoggedIn(sid);
  };

  const onMessage = async (event) => {
    try {
      const msg = JSON.parse(event.nativeEvent.data);
      if (msg.type === 'SPOTIFY_AUTH_SUCCESS' && msg.sessionId) {
        await handleSession(msg.sessionId);
      }
    } catch (e) {}
  };

  React.useEffect(() => {
    if (Platform.OS !== 'web') return;
    // Always listen for postMessage from popup (works cross-origin)
    const onWinMsg = async (ev) => {
      const msg = ev?.data;
      if (msg?.type === 'SPOTIFY_AUTH_SUCCESS' && msg.sessionId) {
        if (popupRef.current && !popupRef.current.closed) popupRef.current.close();
        await handleSession(msg.sessionId);
      }
    };
    window.addEventListener('message', onWinMsg);
    // Also try BroadcastChannel (same-origin only)
    try {
      const bc = new BroadcastChannel('spotify-auth');
      bcRef.current = bc;
      bc.onmessage = onWinMsg;
    } catch (e) {}
    return () => {
      window.removeEventListener('message', onWinMsg);
      if (bcRef.current) {
        try { bcRef.current.close(); } catch (_) {}
        bcRef.current = null;
      }
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    };
  }, []);

  const startWebLogin = () => {
    if (Platform.OS !== 'web') return;
    const w = window.open(loginUrl, 'spotify-login', 'width=520,height=720');
    popupRef.current = w;
    // Poll for blocked or closed popup
    pollRef.current = setInterval(() => {
      if (!popupRef.current || popupRef.current.closed) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    }, 500);
  };

  const renderContent = () => {
    if (Platform.OS === 'web') {
      return (
        <View style={{ padding: spacing(2) }}>
          <Button title="Continue with Spotify" onPress={startWebLogin} />
          <Muted style={{ marginTop: spacing(1) }}>A secure popup to Spotify will open.</Muted>
          <View style={{ marginTop: spacing(2) }}>
            <Muted>Having trouble? Paste Session ID:</Muted>
            <TextInput
              value={manualSession}
              onChangeText={setManualSession}
              placeholder="Session ID"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
              style={{
                marginTop: spacing(1),
                borderWidth: 1,
                borderColor: colors.border,
                backgroundColor: colors.card,
                color: colors.text,
                borderRadius: 10,
                padding: 12,
              }}
            />
            <Button
              title="Use Session ID"
              onPress={() => manualSession && handleSession(manualSession.trim())}
              style={{ marginTop: spacing(1) }}
            />
          </View>
        </View>
      );
    }
    return (
      <View style={{ flex: 1, margin: spacing(2), overflow: 'hidden', borderRadius: 16, borderWidth: 1, borderColor: colors.border }}>
        <WebView
          source={{ uri: loginUrl }}
          onMessage={onMessage}
          originWhitelist={["*"]}
          incognito
          javaScriptEnabled
          domStorageEnabled
          setSupportMultipleWindows={false}
          startInLoadingState
          style={{ backgroundColor: colors.card }}
        />
      </View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: spacing(2) }}>
      <Card>
        <H1>Connect your Spotify</H1>
        <Muted>We never store your password. OAuth is handled by Spotify.</Muted>
      </Card>
      {renderContent()}
    </View>
  );
}
