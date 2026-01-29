import { View, Text, StyleSheet, Animated } from 'react-native';
import { useRef, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/hooks/useTheme';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: keyof typeof Ionicons.glyphMap;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  gradient?: boolean;
  delay?: number;
}

export function StatCard({
  title,
  value,
  icon,
  trend = 'neutral',
  trendValue,
  gradient = false,
  delay = 0,
}: StatCardProps) {
  const theme = useTheme();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const trendColors = {
    up: theme.success,
    down: theme.error,
    neutral: theme.textTertiary,
  };

  const trendIcons = {
    up: 'trending-up' as const,
    down: 'trending-down' as const,
    neutral: 'remove' as const,
  };

  const content = (
    <>
      <View style={styles.iconContainer}>
        <Ionicons
          name={icon}
          size={24}
          color={gradient ? '#ffffff' : theme.primary}
        />
      </View>
      <Text
        style={[
          styles.value,
          { color: gradient ? '#ffffff' : theme.text },
        ]}
      >
        {typeof value === 'number' ? value.toLocaleString() : value}
      </Text>
      <Text
        style={[
          styles.title,
          { color: gradient ? 'rgba(255,255,255,0.8)' : theme.textSecondary },
        ]}
      >
        {title}
      </Text>
      {trendValue && (
        <View style={styles.trendContainer}>
          <Ionicons
            name={trendIcons[trend]}
            size={14}
            color={gradient ? '#ffffff' : trendColors[trend]}
          />
          <Text
            style={[
              styles.trendText,
              { color: gradient ? '#ffffff' : trendColors[trend] },
            ]}
          >
            {trendValue}
          </Text>
        </View>
      )}
    </>
  );

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      {gradient ? (
        <LinearGradient
          colors={theme.gradient as unknown as string[]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradientCard}
        >
          {content}
        </LinearGradient>
      ) : (
        <View style={[styles.card, { backgroundColor: theme.card }]}>
          {content}
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minWidth: 150,
  },
  card: {
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  gradientCard: {
    padding: 16,
    borderRadius: 16,
  },
  iconContainer: {
    marginBottom: 12,
  },
  value: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 4,
  },
  title: {
    fontSize: 14,
    fontWeight: '500',
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  trendText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
});