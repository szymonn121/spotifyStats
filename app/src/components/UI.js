import React from 'react';
import { View, Text, ActivityIndicator, TouchableOpacity, Animated, ScrollView, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, shadow, glassEffect } from '../theme';
import AnimatedBackground from './AnimatedBackground';

export function Screen({ children, style }) {
  return (
    <View style={[{ flex: 1, backgroundColor: colors.bg, position: 'relative', overflow: 'hidden' }, style]}>
      <AnimatedBackground />
      <LinearGradient 
        colors={['rgba(12, 16, 28, 0.95)', 'rgba(18, 24, 38, 0.95)', 'rgba(12, 16, 28, 0.95)']} 
        style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} 
      />
      {children}
    </View>
  );
}

export function Card({ children, style, pressable, onPress }) {
  const [scale] = React.useState(new Animated.Value(1));
  
  const handlePressIn = () => {
    Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, tension: 120, friction: 14 }).start();
  };
  
  const handlePressOut = () => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, tension: 120, friction: 14 }).start();
  };

  const content = (
    <Animated.View style={[{
      ...glassEffect,
      borderRadius: 20,
      padding: spacing(2.5),
      marginHorizontal: Platform.OS === 'web' ? spacing(1.5) : spacing(2),
      marginVertical: spacing(1.5),
      ...shadow,
      transform: [{ scale }],
    }, style]}>
      {children}
    </Animated.View>
  );

  if (pressable || onPress) {
    return (
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.9}
      >
        {content}
      </TouchableOpacity>
    );
  }
  return content;
}

export function H1({ children, style }) {
  return <Text style={[{ color: colors.text, fontSize: 28, fontWeight: '700', letterSpacing: -0.5 }, style]}>{children}</Text>;
}

export function H2({ children, style }) {
  return <Text style={[{ color: colors.text, fontSize: 20, fontWeight: '600', letterSpacing: -0.3 }, style]}>{children}</Text>;
}

export function Muted({ children, style }) {
  return <Text style={[{ color: colors.textMuted, fontSize: 14, lineHeight: 20 }, style]}>{children}</Text>;
}

export function Loading({ text = 'Loading...' }) {
  const opacity = React.useRef(new Animated.Value(0)).current;
  
  React.useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.3, duration: 800, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <View style={{ padding: spacing(4), alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={{ opacity }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </Animated.View>
      <Muted style={{ marginTop: spacing(2) }}>{text}</Muted>
    </View>
  );
}

export function Button({ title, onPress, style, variant = 'primary' }) {
  const [scale] = React.useState(new Animated.Value(1));
  
  const handlePressIn = () => {
    Animated.spring(scale, { toValue: 0.95, useNativeDriver: true, tension: 120, friction: 14 }).start();
  };
  
  const handlePressOut = () => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, tension: 120, friction: 14 }).start();
  };

  const getBgColor = () => {
    if (variant === 'danger') return colors.danger;
    if (variant === 'secondary') return colors.secondary;
    return colors.primary;
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={0.8}
    >
      <Animated.View style={[{
        backgroundColor: getBgColor(),
        padding: spacing(1.8),
        borderRadius: 12,
        alignItems: 'center',
        ...shadow,
        transform: [{ scale }],
      }, style]}>
        <Text style={{ color: '#fff', fontWeight: '700', fontSize: 15 }}>{title}</Text>
      </Animated.View>
    </TouchableOpacity>
  );
}
