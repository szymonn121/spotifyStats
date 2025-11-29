import React from 'react';
import { View, Text, TouchableOpacity, Animated, Modal, Image, StyleSheet, Platform } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchMe, setSessionId } from '../api';
import { colors, spacing, glassEffect, shadow } from '../theme';

export default function Header() {
  const { data: user } = useQuery({ queryKey: ['me'], queryFn: fetchMe });
  const [menuVisible, setMenuVisible] = React.useState(false);
  const slideAnim = React.useRef(new Animated.Value(300)).current;

  React.useEffect(() => {
    if (menuVisible) {
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 80,
        friction: 12,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: 300,
        duration: 250,
        useNativeDriver: true,
      }).start();
    }
  }, [menuVisible]);

  const handleLogout = async () => {
    setMenuVisible(false);
    if (typeof window !== 'undefined' && window.confirm) {
      if (!window.confirm('Sign out of Spotify?')) return;
    }
    await setSessionId('');
    window.location.reload();
  };

  return (
    <>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.logo}>stats.fm</Text>
            <Text style={styles.logoSub}>for Spotify</Text>
          </View>
          <TouchableOpacity
            onPress={() => setMenuVisible(true)}
            style={styles.profileButton}
            activeOpacity={0.8}
          >
            {user?.images?.[0]?.url ? (
              <Image source={{ uri: user.images[0].url }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarPlaceholder]}>
                <Text style={styles.avatarText}>
                  {user?.display_name?.charAt(0)?.toUpperCase() || user?.id?.charAt(0)?.toUpperCase() || '?'}
                </Text>
              </View>
            )}
            <View style={{ marginLeft: spacing(1.5) }}>
              <Text style={styles.userName}>{user?.display_name || user?.id || 'User'}</Text>
              <Text style={styles.userBadge}>{user?.product?.toUpperCase() || 'FREE'}</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      <Modal
        visible={menuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setMenuVisible(false)}
        >
          <Animated.View
            style={[styles.menuPanel, { transform: [{ translateX: slideAnim }] }]}
            onStartShouldSetResponder={() => true}
          >
            <View style={styles.menuHeader}>
              <View style={styles.menuProfile}>
                {user?.images?.[0]?.url ? (
                  <Image source={{ uri: user.images[0].url }} style={styles.menuAvatar} />
                ) : (
                  <View style={[styles.menuAvatar, styles.avatarPlaceholder]}>
                    <Text style={styles.menuAvatarText}>
                      {user?.display_name?.charAt(0)?.toUpperCase() || user?.id?.charAt(0)?.toUpperCase() || '?'}
                    </Text>
                  </View>
                )}
                <View style={{ marginLeft: spacing(2) }}>
                  <Text style={styles.menuUserName}>{user?.display_name || user?.id}</Text>
                  <Text style={styles.menuUserEmail}>{user?.email}</Text>
                </View>
              </View>
            </View>

            <View style={styles.menuDivider} />

            <TouchableOpacity style={styles.menuItem} onPress={() => setMenuVisible(false)}>
              <Text style={styles.menuItemText}>Settings</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={() => setMenuVisible(false)}>
              <Text style={styles.menuItemText}>About</Text>
            </TouchableOpacity>

            <View style={styles.menuDivider} />

            <TouchableOpacity style={[styles.menuItem, styles.menuItemDanger]} onPress={handleLogout}>
              <Text style={styles.menuItemTextDanger}>Sign Out</Text>
            </TouchableOpacity>
          </Animated.View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    ...glassEffect,
    ...shadow,
    paddingTop: spacing(2),
    paddingBottom: spacing(1.5),
    paddingHorizontal: Platform.OS === 'web' ? spacing(4) : spacing(2),
    maxWidth: Platform.OS === 'web' ? 1400 : '100%',
    width: '100%',
    alignSelf: 'center',
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: -1,
  },
  logoSub: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: -4,
  },
  profileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing(1),
    borderRadius: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  avatarPlaceholder: {
    backgroundColor: colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  userName: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  userBadge: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '700',
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  menuPanel: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 300,
    ...glassEffect,
    backgroundColor: 'rgba(20, 25, 38, 0.95)',
    ...shadow,
    paddingTop: spacing(6),
  },
  menuHeader: {
    padding: spacing(3),
  },
  menuProfile: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 3,
    borderColor: colors.primary,
  },
  menuAvatarText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '700',
  },
  menuUserName: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
  },
  menuUserEmail: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 4,
  },
  menuDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing(2),
    marginHorizontal: spacing(3),
  },
  menuItem: {
    paddingVertical: spacing(2),
    paddingHorizontal: spacing(3),
  },
  menuItemText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '500',
  },
  menuItemDanger: {
    backgroundColor: 'rgba(255, 87, 87, 0.1)',
  },
  menuItemTextDanger: {
    color: colors.danger,
    fontSize: 16,
    fontWeight: '600',
  },
});