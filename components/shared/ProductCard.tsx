import { View, Text, StyleSheet, Pressable, Animated } from 'react-native';
import { useRef } from 'react';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { Badge } from '@/components/ui/Badge';
import { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  onPress?: () => void;
  compact?: boolean;
}

export function ProductCard({ product, onPress, compact = false }: ProductCardProps) {
  const theme = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const getStockStatus = () => {
    if (product.quantity === 0) return { variant: 'error' as const, label: 'Out of Stock' };
    if (product.quantity <= product.minStock) return { variant: 'warning' as const, label: 'Low Stock' };
    return { variant: 'success' as const, label: 'In Stock' };
  };

  const stockStatus = getStockStatus();

  if (compact) {
    return (
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <Pressable
          onPress={onPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          style={[styles.compactContainer, { backgroundColor: theme.card }]}
        >
          <Image
            source={{ uri: product.image }}
            style={styles.compactImage}
            contentFit="cover"
          />
          <View style={styles.compactContent}>
            <Text style={[styles.compactName, { color: theme.text }]} numberOfLines={1}>
              {product.name}
            </Text>
            <Text style={[styles.compactSku, { color: theme.textTertiary }]}>
              {product.sku}
            </Text>
            <View style={styles.compactFooter}>
              <Text style={[styles.compactPrice, { color: theme.primary }]}>
                ${product.price.toFixed(2)}
              </Text>
              <Badge
                label={`${product.quantity}`}
                variant={stockStatus.variant}
                size="sm"
              />
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color={theme.textTertiary} />
        </Pressable>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[styles.container, { backgroundColor: theme.card }]}
      >
        <Image
          source={{ uri: product.image }}
          style={styles.image}
          contentFit="cover"
        />
        <View style={styles.content}>
          <View style={styles.header}>
            <Badge label={stockStatus.label} variant={stockStatus.variant} size="sm" />
          </View>
          <Text style={[styles.name, { color: theme.text }]} numberOfLines={2}>
            {product.name}
          </Text>
          <Text style={[styles.sku, { color: theme.textTertiary }]}>
            SKU: {product.sku}
          </Text>
          <View style={styles.footer}>
            <Text style={[styles.price, { color: theme.primary }]}>
              ${product.price.toFixed(2)}
            </Text>
            <View style={styles.stockInfo}>
              <Ionicons name="cube-outline" size={14} color={theme.textSecondary} />
              <Text style={[styles.stockText, { color: theme.textSecondary }]}>
                {product.quantity} units
              </Text>
            </View>
          </View>
          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={14} color={theme.textTertiary} />
            <Text style={[styles.locationText, { color: theme.textTertiary }]}>
              {product.warehouseLocation}
            </Text>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  image: {
    width: '100%',
    height: 140,
  },
  content: {
    padding: 14,
  },
  header: {
    marginBottom: 8,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  sku: {
    fontSize: 12,
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  price: {
    fontSize: 20,
    fontWeight: '700',
  },
  stockInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stockText: {
    fontSize: 13,
    marginLeft: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    fontSize: 12,
    marginLeft: 4,
  },
  // Compact styles
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  compactImage: {
    width: 56,
    height: 56,
    borderRadius: 10,
  },
  compactContent: {
    flex: 1,
    marginLeft: 12,
  },
  compactName: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  compactSku: {
    fontSize: 12,
    marginBottom: 6,
  },
  compactFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  compactPrice: {
    fontSize: 16,
    fontWeight: '700',
  },
});