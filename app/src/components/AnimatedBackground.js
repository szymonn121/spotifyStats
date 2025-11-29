import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export default function AnimatedBackground() {
  const anim1 = useRef(new Animated.Value(0)).current;
  const anim2 = useRef(new Animated.Value(0)).current;
  const anim3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const createAnimation = (animValue, duration) => {
      return Animated.loop(
        Animated.sequence([
          Animated.timing(animValue, {
            toValue: 1,
            duration: duration,
            useNativeDriver: true,
          }),
          Animated.timing(animValue, {
            toValue: 0,
            duration: duration,
            useNativeDriver: true,
          }),
        ])
      );
    };

    createAnimation(anim1, 8000).start();
    createAnimation(anim2, 12000).start();
    createAnimation(anim3, 10000).start();
  }, []);

  const { width, height } = Dimensions.get('window');
  const size = Math.max(width, height) * 0.6;

  const interpolate = (anim, outputRange) => {
    return anim.interpolate({
      inputRange: [0, 1],
      outputRange,
    });
  };

  return (
    <>
      <Animated.View
        style={{
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          opacity: 0.2,
          transform: [
            { translateX: interpolate(anim1, [-100, 100]) },
            { translateY: interpolate(anim1, [-50, 50]) },
            { scale: interpolate(anim1, [0.8, 1.2]) },
          ],
          top: '10%',
          left: '-20%',
        }}
      >
        <LinearGradient
          colors={['#1ed760', '#00d4aa', 'transparent']}
          style={{ width: '100%', height: '100%', borderRadius: size / 2 }}
        />
      </Animated.View>

      <Animated.View
        style={{
          position: 'absolute',
          width: size * 0.8,
          height: size * 0.8,
          borderRadius: (size * 0.8) / 2,
          opacity: 0.18,
          transform: [
            { translateX: interpolate(anim2, [100, -100]) },
            { translateY: interpolate(anim2, [50, -50]) },
            { scale: interpolate(anim2, [1.2, 0.8]) },
          ],
          bottom: '20%',
          right: '-15%',
        }}
      >
        <LinearGradient
          colors={['#ff6b6b', '#ff5757', 'transparent']}
          style={{ width: '100%', height: '100%', borderRadius: (size * 0.8) / 2 }}
        />
      </Animated.View>

      <Animated.View
        style={{
          position: 'absolute',
          width: size * 0.7,
          height: size * 0.7,
          borderRadius: (size * 0.7) / 2,
          opacity: 0.15,
          transform: [
            { translateX: interpolate(anim3, [-80, 80]) },
            { translateY: interpolate(anim3, [80, -80]) },
            { scale: interpolate(anim3, [0.9, 1.1]) },
          ],
          top: '50%',
          right: '30%',
        }}
      >
        <LinearGradient
          colors={['#c77dff', '#9d4edd', 'transparent']}
          style={{ width: '100%', height: '100%', borderRadius: (size * 0.7) / 2 }}
        />
      </Animated.View>

      <Animated.View
        style={{
          position: 'absolute',
          width: size * 0.6,
          height: size * 0.6,
          borderRadius: (size * 0.6) / 2,
          opacity: 0.16,
          transform: [
            { translateX: interpolate(anim1, [80, -80]) },
            { translateY: interpolate(anim2, [-60, 60]) },
            { scale: interpolate(anim3, [1.1, 0.9]) },
          ],
          bottom: '10%',
          left: '20%',
        }}
      >
        <LinearGradient
          colors={['#ffd60a', '#ffb700', 'transparent']}
          style={{ width: '100%', height: '100%', borderRadius: (size * 0.6) / 2 }}
        />
      </Animated.View>

      <Animated.View
        style={{
          position: 'absolute',
          width: size * 0.5,
          height: size * 0.5,
          borderRadius: (size * 0.5) / 2,
          opacity: 0.17,
          transform: [
            { translateX: interpolate(anim2, [-70, 70]) },
            { translateY: interpolate(anim1, [70, -70]) },
            { scale: interpolate(anim2, [0.85, 1.15]) },
          ],
          top: '30%',
          left: '60%',
        }}
      >
        <LinearGradient
          colors={['#5b8ff9', '#3a7bd5', 'transparent']}
          style={{ width: '100%', height: '100%', borderRadius: (size * 0.5) / 2 }}
        />
      </Animated.View>
    </>
  );
}
