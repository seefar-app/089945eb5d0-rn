import { View, Text, StyleSheet, Pressable, Animated, TextInput } from 'react-native';
import { useRef, useState } from 'react';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';
import { ScanResult } from '@/types';

interface ScanItemProps {
  item: ScanResult;
  onUpdateQuantity: (quantity: number) => void;
  onRemove: () => void;
}

export function ScanItem({ item, onUpdateQuantity, onRemove }: ScanItemProps) {
  const theme = useTheme();
  const [isEditing, setIsEditing] = useState(false);
  const [tempQuantity, setTempQuantity] = useState(String(item.quantity));
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handleQuantityChange = (delta: number) => {
    const newQuantity = Math.max(1, item.quantity + delta);
    onUpdateQuantity(newQuantity);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleQuantitySubmit = () => {
    const parsed = parseInt(tempQuantity, 10);
    if (!isNaN(parsed) && parsed > 0) {
      onUpdateQuantity(parsed);
    } else {
      setTempQuantity(String(item.quantity));
    }
    setIsEditing(false);
  };

  const handleRemove = () => {
    Animated.timing(scaleAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      onRemove();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    });
  };

  return (
    <Animated.View
      style={[
        styles.container,
        { backgroundColor: theme.card, transform: [{ scale: scaleAnim }] },
      ]}
    >
      <Image
        source={{ uri: item.product.image }}
        style={styles.image}
        contentFit="cover"
      />
      <View style={styles.content}>
        <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>
          {item.product.name}
        </Text>
        <Text style={[styles.sku, { color: theme.textTertiary }]}>
          {item.product.sku}
        </Text>
        <Text style={[styles.price, { color: theme.primary }]}>
          ${(item.product.price * item.quantity).toFixed(2)}
        </Text>
      </View>
      <View style={styles.quantityContainer}>
        <Pressable
          onPress={() => handleQuantityChange(-1)}
          style={[styles.quantityButton, { backgroundColor: theme.cardAlt }]}
        >
          <Ionicons name="remove" size={18} color={theme.text} />
        </Pressable>
        {isEditing ? (
          <TextInput
            value={tempQuantity}
            onChangeText={setTempQuantity}
            onBlur={handleQuantitySubmit}
            onSubmitEditing={handleQuantitySubmit}
            keyboardType="numeric"
            autoFocus
            style={[styles.quantityInput, { color: theme.text, borderColor: theme.primary }]}
          />
        ) : (
          <Pressable onPress={() => setIsEditing(true)}>
            <Text style={[styles.quantity, { color: theme.text }]}>{item.quantity}</Text>
          </Pressable>
        )}
        <Pressable
          onPress={() => handleQuantityChange(1)}
          style={[styles.quantityButton, { backgroundColor: theme.cardAlt }]}
        >
          <Ionicons name="add" size={18} color={theme.text} />
        </Pressable>
      </View>
      <Pressable onPress={handleRemove} style={styles.removeButton}>
        <Ionicons name="trash-outline" size={20} color={theme.error} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  image: {
    width: 50,
    height: 50,
    borderRadius: 8,
  },
  content: {
    flex: 1,
    marginLeft: 12,
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  sku: {
    fontSize: 11,
    marginBottom: 4,
  },
  price: {
    fontSize: 14,
    fontWeight: '700',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
  },
  quantityButton: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantity: {
    fontSize: 16,
    fontWeight: '600',
    minWidth: 32,
    textAlign: 'center',
  },
  quantityInput: {
    fontSize: 16,
    fontWeight: '600',
    minWidth: 40,
    textAlign: 'center',
    borderWidth: 1,
    borderRadius: 6,
    paddingVertical: 2,
    paddingHorizontal: 4,
  },
  removeButton: {
    padding: 8,
  },
});