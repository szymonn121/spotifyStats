import React from 'react';
import { View, Text } from 'react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import RootNavigation from './navigation';
import LoginScreen from './screens/LoginScreen';
import { getSessionId } from './api';

const queryClient = new QueryClient();

export default function App() {
  const [sessionId, setSessionId] = React.useState(null);
  const [checked, setChecked] = React.useState(false);

  React.useEffect(() => {
    (async () => {
      const s = await getSessionId();
      setSessionId(s);
      setChecked(true);
    })();
  }, []);

  if (!checked) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="light" />
      {sessionId ? <RootNavigation /> : <LoginScreen onLoggedIn={(sid) => setSessionId(sid)} />}
    </QueryClientProvider>
  );
}
