import { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Animated,
  Alert,
  Switch,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/store/useAuthStore';
import { Avatar } from '@/components/ui/Avatar';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

interface SettingItem {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  type: 'navigate' | 'toggle' | 'action';
  value?: boolean;
  onPress?: () => void;
  destructive?: boolean;
}

export default function ProfileScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuthStore();
  
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkModeEnabled, setDarkModeEnabled] = useState(false);
  const [offlineModeEnabled, setOfflineModeEnabled] = useState(true);
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            logout();
            router.replace('/(auth)/login');
          },
        },
      ]
    );
  };

  const settingsSections = [
    {
      title: 'Preferences',
      items: [
        {
          id: 'notifications',
          icon: 'notifications-outline',
          title: 'Push Notifications',
          subtitle: 'Receive alerts for low stock and updates',
          type: 'toggle',
          value: notificationsEnabled,
          onPress: () => setNotificationsEnabled(!notificationsEnabled),
        },
        {
          id: 'darkmode',
          icon: 'moon-outline',
          title: 'Dark Mode',
          subtitle: 'Use dark theme',
          type: 'toggle',
          value: darkModeEnabled,
          onPress: () => setDarkModeEnabled(!darkModeEnabled),
        },
        {
          id: 'offline',
          icon: 'cloud-offline-outline',
          title: 'Offline Mode',
          subtitle: 'Save scans when offline',
          type: 'toggle',
          value: offlineModeEnabled,
          onPress: () => setOfflineModeEnabled(!offlineModeEnabled),
        },
      ] as SettingItem[],
    },
    {
      title: 'Account',
      items: [
        {
          id: 'editprofile',
          icon: 'person-outline',
          title: 'Edit Profile',
          type: 'navigate',
        },
        {
          id: 'security',
          icon: 'shield-checkmark-outline',
          title: 'Security',
          subtitle: 'Password & biometrics',
          type: 'navigate',
        },
        {
          id: 'warehouse',
          icon: 'business-outline',
          title: 'Warehouse Settings',
          type: 'navigate',
        },
      ] as SettingItem[],
    },
    {
      title: 'Support',
      items: [
        {
          id: 'help',
          icon: 'help-circle-outline',
          title: 'Help & Support',
          type: 'navigate',
        },
        {
          id: 'feedback',
          icon: 'chatbubble-outline',
          title: 'Send Feedback',
          type: 'navigate',
        },
        {
          id: 'about',
          icon: 'information-circle-outline',
          title: 'About',
          subtitle: 'Version 1.0.0',
          type: 'navigate',
        },
      ] as SettingItem[],
    },
    {
      title: '',
      items: [
        {
          id: 'logout',
          icon: 'log-out-outline',
          title: 'Sign Out',
          type: 'action',
          onPress: handleLogout,
          destructive: true,
        },
      ] as SettingItem[],
    },
  ];

  const getRoleBadge = () => {
    switch (user?.role) {
      case 'admin':
        return { label: 'Administrator', variant: 'error' as const };
      case 'manager':
        return { label: 'Manager', variant: 'warning' as const };
      default:
        return { label: 'Warehouse Staff', variant: 'info' as const };
    }
  };

  const roleBadge = getRoleBadge();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <LinearGradient
          colors={theme.gradient as unknown as string[]}
          style={[styles.header, { paddingTop: insets.top + 20 }]}
        >
          <Animated.View
            style={[
              styles.profileSection,
              { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
            ]}
          >
            <Avatar
              uri={user?.avatar}
              name={user?.name}
              size="xl"
              showStatus
              status="online"
            />
            <Text style={styles.userName}>{user?.name || 'User'}</Text>
            <Text style={styles.userEmail}>{user?.email}</Text>
            <Badge label={roleBadge.label} variant={roleBadge.variant} />
          </Animated.View>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Ionicons name="receipt-outline" size={22} color="rgba(255,255,255,0.8)" />
              <Text style={styles.statValue}>24</Text>
              <Text style={styles.statLabel}>Invoices</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Ionicons name="cube-outline" size={22} color="rgba(255,255,255,0.8)" />
              <Text style={styles.statValue}>156</Text>
              <Text style={styles.statLabel}>Scans</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Ionicons name="time-outline" size={22} color="rgba(255,255,255,0.8)" />
              <Text style={styles.statValue}>3mo</Text>
              <Text style={styles.statLabel}>Active</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Settings */}
        <Animated.View
          style={[
            styles.content,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          {settingsSections.map((section, sectionIndex) => (
            <View key={sectionIndex} style={styles.section}>
              {section.title && (
                <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
                  {section.title}
                </Text>
              )}
              <Card padding="none" style={styles.settingsCard}>
                {section.items.map((item, itemIndex) => (
                  <Pressable
                    key={item.id}
                    onPress={item.type === 'toggle' || item.type === 'action' ? item.onPress : undefined}
                    style={[
                      styles.settingItem,
                      itemIndex < section.items.length - 1 && [
                        styles.settingItemBorder,
                        { borderBottomColor: theme.border },
                      ],
                    ]}
                  >
                    <View
                      style={[
                        styles.settingIcon,
                        {
                          backgroundColor: item.destructive
                            ? theme.errorBg
                            : `${theme.primary}15`,
                        },
                      ]}
                    >
                      <Ionicons
                        name={item.icon}
                        size={20}
                        color={item.destructive ? theme.error : theme.primary}
                      />
                    </View>
                    <View style={styles.settingContent}>
                      <Text
                        style={[
                          styles.settingTitle,
                          { color: item.destructive ? theme.error : theme.text },
                        ]}
                      >
                        {item.title}
                      </Text>
                      {item.subtitle && (
                        <Text style={[styles.settingSubtitle, { color: theme.textTertiary }]}>
                          {item.subtitle}
                        </Text>
                      )}
                    </View>
                    {item.type === 'toggle' && (
                      <Switch
                        value={item.value}
                        onValueChange={item.onPress}
                        trackColor={{
                          false: theme.border,
                          true: theme.primaryLight,
                        }}
                        thumbColor={item.value ? theme.primary : '#f4f3f4'}
                      />
                    )}
                    {item.type === 'navigate' && (
                      <Ionicons
                        name="chevron-forward"
                        size={20}
                        color={theme.textTertiary}
                      />
                    )}
                  </Pressable>
                ))}
              </Card>
            </View>
          ))}

          <View style={{ height: 120 }} />
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  profileSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  userName: {
    fontSize: 24,
    fontWeight: '800',
    color: '#ffffff',
    marginTop: 16,
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 16,
    padding: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffff',
    marginTop: 4,
  },
  statLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
    marginLeft: 4,
  },
  settingsCard: {
    overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
  },
  settingItemBorder: {
    borderBottomWidth: 1,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  settingSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
});