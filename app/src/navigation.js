import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from './theme';
import Header from './components/Header';
import DashboardScreen from './screens/DashboardScreenNew';
import TopScreen from './screens/TopScreenNew';
import RecentScreen from './screens/RecentScreenNew';
import PlaylistsScreen from './screens/PlaylistsScreenNew';
import ProfileScreen from './screens/ProfileScreen';
import HistoryScreen from './screens/HistoryScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: 'transparent',
    card: 'rgba(25, 32, 48, 0.95)',
    text: colors.text,
    border: colors.border,
    primary: colors.primary,
  },
};

function DashboardStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="DashboardHome" component={DashboardScreen} />
      <Stack.Screen name="History" component={HistoryScreen} />
    </Stack.Navigator>
  );
}

export default function RootNavigation() {
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Header />
      <NavigationContainer theme={navTheme}>
        <Tab.Navigator
          screenOptions={{
            headerShown: false,
            tabBarStyle: {
              backgroundColor: 'rgba(20, 25, 38, 0.98)',
              borderTopColor: 'rgba(30, 215, 96, 0.2)',
              borderTopWidth: 2,
              paddingBottom: Platform.OS === 'web' ? 12 : 8,
              paddingTop: 12,
              height: Platform.OS === 'web' ? 70 : 65,
              shadowColor: colors.primary,
              shadowOffset: { width: 0, height: -3 },
              shadowOpacity: 0.15,
              shadowRadius: 8,
              elevation: 8,
            },
            tabBarActiveTintColor: colors.primary,
            tabBarInactiveTintColor: colors.textMuted,
            tabBarLabelStyle: { fontSize: 11, fontWeight: '700', marginTop: 4 },
            tabBarIconStyle: { marginTop: 2 },
          }}
        >
          <Tab.Screen 
            name="Dashboard" 
            component={DashboardStack} 
            options={{ 
              tabBarLabel: 'Home',
              tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} />
            }} 
          />
          <Tab.Screen 
            name="Top" 
            component={TopScreen} 
            options={{
              tabBarIcon: ({ color, size }) => <Ionicons name="trophy" size={size} color={color} />
            }}
          />
          <Tab.Screen 
            name="Recent" 
            component={RecentScreen} 
            options={{
              tabBarIcon: ({ color, size }) => <Ionicons name="time" size={size} color={color} />
            }}
          />
          <Tab.Screen 
            name="Playlists" 
            component={PlaylistsScreen} 
            options={{
              tabBarIcon: ({ color, size }) => <Ionicons name="musical-notes" size={size} color={color} />
            }}
          />
          <Tab.Screen 
            name="Profile" 
            component={ProfileScreen} 
            options={{
              tabBarIcon: ({ color, size }) => <Ionicons name="person" size={size} color={color} />
            }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </View>
  );
}
