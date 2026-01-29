import { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Pressable,
  Animated,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/store/useAuthStore';
import { useStore } from '@/store/useStore';
import { StatCard } from '@/components/shared/StatCard';
import { ProductCard } from '@/components/shared/ProductCard';
import { InvoiceCard } from '@/components/shared/InvoiceCard';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { format } from 'date-fns';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { user } = useAuthStore();
  const { dashboardStats, products, invoices, transactions, refreshDashboard } = useStore();
  
  const [refreshing, setRefreshing] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    refreshDashboard();
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
  }, []);

  const lowStockProducts = products.filter((p) => p.quantity <= p.minStock);
  const recentInvoices = invoices.slice(0, 3);
  const recentTransactions = transactions.slice(0, 5);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.primary}
          />
        }
      >
        {/* Header */}
        <LinearGradient
          colors={theme.gradient as unknown as string[]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.header, { paddingTop: insets.top + 16 }]}
        >
          <Animated.View
            style={[
              styles.headerContent,
              { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
            ]}
          >
            <View style={styles.userInfo}>
              <Text style={styles.greeting}>{getGreeting()}</Text>
              <Text style={styles.userName}>{user?.name || 'User'}</Text>
              <View style={styles.roleBadge}>
                <Badge
                  label={user?.role?.replace('_', ' ') || 'Staff'}
                  variant="primary"
                  size="sm"
                />
              </View>
            </View>
            <Avatar
              uri={user?.avatar}
              name={user?.name}
              size="lg"
              showStatus
              status="online"
            />
          </Animated.View>

          <Animated.View
            style={[
              styles.quickActions,
              { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
            ]}
          >
            <Pressable
              style={styles.quickAction}
              onPress={() => router.push('/(tabs)/scan')}
            >
              <View style={styles.quickActionIcon}>
                <Ionicons name="qr-code-outline" size={22} color="#ffffff" />
              </View>
              <Text style={styles.quickActionText}>Quick Scan</Text>
            </Pressable>
            <Pressable
              style={styles.quickAction}
              onPress={() => router.push('/(tabs)/invoices')}
            >
              <View style={styles.quickActionIcon}>
                <Ionicons name="add-circle-outline" size={22} color="#ffffff" />
              </View>
              <Text style={styles.quickActionText}>New Invoice</Text>
            </Pressable>
            <Pressable style={styles.quickAction}>
              <View style={styles.quickActionIcon}>
                <Ionicons name="stats-chart-outline" size={22} color="#ffffff" />
              </View>
              <Text style={styles.quickActionText}>Reports</Text>
            </Pressable>
          </Animated.View>
        </LinearGradient>

        <View style={styles.content}>
          {/* Stats Grid */}
          <View style={styles.statsContainer}>
            <View style={styles.statsRow}>
              <StatCard
                title="Total Products"
                value={dashboardStats.totalProducts}
                icon="cube-outline"
                gradient
                delay={100}
              />
              <StatCard
                title="Low Stock"
                value={dashboardStats.lowStockItems}
                icon="alert-circle-outline"
                trend={dashboardStats.lowStockItems > 2 ? 'down' : 'neutral'}
                delay={200}
              />
            </View>
            <View style={styles.statsRow}>
              <StatCard
                title="Pending Invoices"
                value={dashboardStats.pendingInvoices}
                icon="document-text-outline"
                delay={300}
              />
              <StatCard
                title="Inventory Value"
                value={`$${(dashboardStats.totalValue / 1000).toFixed(1)}k`}
                icon="trending-up-outline"
                trend="up"
                trendValue="+12%"
                delay={400}
              />
            </View>
          </View>

          {/* Low Stock Alert */}
          {lowStockProducts.length > 0 && (
            <Animated.View
              style={[
                styles.section,
                { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
              ]}
            >
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleRow}>
                  <Ionicons name="warning" size={20} color={theme.warning} />
                  <Text style={[styles.sectionTitle, { color: theme.text }]}>
                    Low Stock Alert
                  </Text>
                </View>
                <Pressable>
                  <Text style={[styles.viewAll, { color: theme.primary }]}>View All</Text>
                </Pressable>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {lowStockProducts.map((product) => (
                  <View key={product.id} style={styles.lowStockCard}>
                    <ProductCard product={product} compact />
                  </View>
                ))}
              </ScrollView>
            </Animated.View>
          )}

          {/* Recent Activity */}
          <Animated.View
            style={[
              styles.section,
              { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
            ]}
          >
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                Recent Activity
              </Text>
            </View>
            {recentTransactions.map((transaction, index) => (
              <Pressable
                key={transaction.id}
                style={[styles.activityItem, { backgroundColor: theme.card }]}
                onPress={() => router.push(`/transaction/${transaction.id}`)}
              >
                <View
                  style={[
                    styles.activityIcon,
                    {
                      backgroundColor:
                        transaction.type === 'in' ? theme.successBg : theme.warningBg,
                    },
                  ]}
                >
                  <Ionicons
                    name={transaction.type === 'in' ? 'arrow-down' : 'arrow-up'}
                    size={18}
                    color={transaction.type === 'in' ? theme.success : theme.warning}
                  />
                </View>
                <View style={styles.activityContent}>
                  <Text style={[styles.activityTitle, { color: theme.text }]}>
                    {transaction.product?.name}
                  </Text>
                  <Text style={[styles.activityMeta, { color: theme.textTertiary }]}>
                    {transaction.quantityScanned} units •{' '}
                    {format(transaction.timestamp, 'MMM d, h:mm a')}
                  </Text>
                </View>
                <Badge
                  label={transaction.status}
                  variant={transaction.status === 'completed' ? 'success' : 'warning'}
                  size="sm"
                />
              </Pressable>
            ))}
          </Animated.View>

          {/* Recent Invoices */}
          <Animated.View
            style={[
              styles.section,
              { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
            ]}
          >
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                Recent Invoices
              </Text>
              <Pressable onPress={() => router.push('/(tabs)/invoices')}>
                <Text style={[styles.viewAll, { color: theme.primary }]}>View All</Text>
              </Pressable>
            </View>
            {recentInvoices.map((invoice) => (
              <View key={invoice.id} style={styles.invoiceItem}>
                <InvoiceCard
                  invoice={invoice}
                  onPress={() => router.push(`/invoice/${invoice.id}`)}
                />
              </View>
            ))}
          </Animated.View>

          <View style={{ height: 100 }} />
        </View>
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
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  userInfo: {},
  greeting: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 4,
  },
  userName: {
    fontSize: 26,
    fontWeight: '800',
    color: '#ffffff',
    marginBottom: 8,
  },
  roleBadge: {},
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 16,
    padding: 12,
  },
  quickAction: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  quickActionIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  quickActionText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#ffffff',
  },
  content: {
    paddingHorizontal: 20,
    marginTop: -12,
  },
  statsContainer: {
    marginBottom: 20,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  viewAll: {
    fontSize: 14,
    fontWeight: '600',
  },
  lowStockCard: {
    width: width * 0.75,
    marginRight: 12,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  activityMeta: {
    fontSize: 12,
  },
  invoiceItem: {
    marginBottom: 12,
  },
});