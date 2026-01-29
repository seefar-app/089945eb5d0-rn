import { View, Text, StyleSheet, Pressable, Animated } from 'react-native';
import { useRef } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { useTheme } from '@/hooks/useTheme';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Invoice } from '@/types';

interface InvoiceCardProps {
  invoice: Invoice;
  onPress?: () => void;
}

export function InvoiceCard({ invoice, onPress }: InvoiceCardProps) {
  const theme = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.98,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const getStatusVariant = () => {
    switch (invoice.status) {
      case 'paid':
        return 'success';
      case 'sent':
        return 'info';
      case 'generated':
        return 'warning';
      case 'archived':
        return 'default';
      default:
        return 'default';
    }
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[styles.container, { backgroundColor: theme.card }]}
      >
        <View style={styles.header}>
          <View style={styles.invoiceInfo}>
            <Text style={[styles.invoiceNumber, { color: theme.text }]}>
              {invoice.invoiceNumber}
            </Text>
            <Badge
              label={invoice.status}
              variant={getStatusVariant()}
              size="sm"
              pulse={invoice.status === 'sent'}
            />
          </View>
          <Text style={[styles.amount, { color: theme.primary }]}>
            ${invoice.totalAmount.toFixed(2)}
          </Text>
        </View>

        {invoice.customerName && (
          <View style={styles.customerRow}>
            <Ionicons name="business-outline" size={14} color={theme.textTertiary} />
            <Text style={[styles.customerName, { color: theme.textSecondary }]}>
              {invoice.customerName}
            </Text>
          </View>
        )}

        <View style={styles.divider} />

        <View style={styles.footer}>
          <View style={styles.responsibleRow}>
            <Avatar
              uri={invoice.responsibleUser?.avatar}
              name={invoice.responsibleUser?.name}
              size="xs"
            />
            <Text style={[styles.responsibleName, { color: theme.textSecondary }]}>
              {invoice.responsibleUser?.name || 'Unassigned'}
            </Text>
          </View>
          <View style={styles.dateRow}>
            <Ionicons name="calendar-outline" size={14} color={theme.textTertiary} />
            <Text style={[styles.dateText, { color: theme.textTertiary }]}>
              {format(invoice.createdDate, 'MMM d, yyyy')}
            </Text>
          </View>
        </View>

        <View style={styles.itemsRow}>
          <Ionicons name="cube-outline" size={14} color={theme.textTertiary} />
          <Text style={[styles.itemsText, { color: theme.textTertiary }]}>
            {invoice.items.length} item{invoice.items.length !== 1 ? 's' : ''}
          </Text>
          {invoice.emailSent && (
            <View style={styles.emailBadge}>
              <Ionicons name="mail" size={12} color={theme.success} />
              <Text style={[styles.emailText, { color: theme.success }]}>Sent</Text>
            </View>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  invoiceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  invoiceNumber: {
    fontSize: 16,
    fontWeight: '700',
  },
  amount: {
    fontSize: 20,
    fontWeight: '700',
  },
  customerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  customerName: {
    fontSize: 14,
    marginLeft: 6,
  },
  divider: {
    height: 1,
    backgroundColor: '#e5e5e5',
    marginVertical: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  responsibleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  responsibleName: {
    fontSize: 13,
    marginLeft: 8,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 12,
    marginLeft: 4,
  },
  itemsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemsText: {
    fontSize: 12,
    marginLeft: 4,
  },
  emailBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 'auto',
  },
  emailText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
});