import { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Alert,
  Animated,
  ScrollView,
  TextInput,
  Modal,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ScanItem } from '@/components/shared/ScanItem';
import { StaffSelector } from '@/components/shared/StaffSelector';
import { EmptyState } from '@/components/shared/EmptyState';
import { Product } from '@/types';

const { height } = Dimensions.get('window');

export default function ScanScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  
  const {
    products,
    scanSession,
    selectedResponsible,
    staffMembers,
    addToScanSession,
    updateScanQuantity,
    removeFromScanSession,
    clearScanSession,
    setSelectedResponsible,
    createInvoice,
    getProductByQR,
  } = useStore();

  const [isScanning, setIsScanning] = useState(false);
  const [scannedProduct, setScannedProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState('1');
  const [showProductModal, setShowProductModal] = useState(false);
  const [manualSku, setManualSku] = useState('');
  const [showManualEntry, setShowManualEntry] = useState(false);
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    if (isScanning) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    }
  }, [isScanning]);

  const handleBarCodeScanned = ({ data }: { data: string }) => {
    const product = getProductByQR(data);
    if (product) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setScannedProduct(product);
      setQuantity('1');
      setShowProductModal(true);
      setIsScanning(false);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Product Not Found', `No product found with code: ${data}`);
    }
  };

  const handleManualSearch = () => {
    const product = products.find(
      (p) => p.sku.toLowerCase() === manualSku.toLowerCase() ||
             p.qrCode.toLowerCase() === manualSku.toLowerCase()
    );
    if (product) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setScannedProduct(product);
      setQuantity('1');
      setShowProductModal(true);
      setShowManualEntry(false);
      setManualSku('');
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Product Not Found', `No product found with SKU: ${manualSku}`);
    }
  };

  const handleAddProduct = () => {
    if (scannedProduct) {
      const qty = parseInt(quantity, 10) || 1;
      addToScanSession({
        productId: scannedProduct.id,
        product: scannedProduct,
        scannedAt: new Date(),
        quantity: qty,
      });
      setShowProductModal(false);
      setScannedProduct(null);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  };

  const handleCreateInvoice = () => {
    if (!selectedResponsible) {
      Alert.alert('Select Staff', 'Please select a responsible staff member for this invoice.');
      return;
    }
    if (scanSession.length === 0) {
      Alert.alert('No Items', 'Please scan at least one product to create an invoice.');
      return;
    }
    
    const invoice = createInvoice(selectedResponsible.id);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.push(`/invoice/${invoice.id}`);
  };

  const totalAmount = scanSession.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  if (!permission) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.text }}>Requesting camera permission...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background, paddingTop: insets.top }]}>
        <EmptyState
          icon="camera-outline"
          title="Camera Access Required"
          description="Please grant camera permission to scan QR codes and barcodes for inventory management."
          actionLabel="Grant Permission"
          onAction={requestPermission}
        />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <LinearGradient
        colors={theme.gradient as unknown as string[]}
        style={[styles.header, { paddingTop: insets.top + 12 }]}
      >
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Scan Products</Text>
          <Text style={styles.headerSubtitle}>
            {scanSession.length} item{scanSession.length !== 1 ? 's' : ''} scanned
          </Text>
        </View>
        {scanSession.length > 0 && (
          <Pressable onPress={clearScanSession} style={styles.clearButton}>
            <Ionicons name="trash-outline" size={18} color="rgba(255,255,255,0.8)" />
            <Text style={styles.clearText}>Clear</Text>
          </Pressable>
        )}
      </LinearGradient>

      <Animated.ScrollView
        style={[styles.content, { opacity: fadeAnim }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Scanner Section */}
        <Card style={styles.scannerCard}>
          {isScanning ? (
            <View style={styles.cameraContainer}>
              <CameraView
                style={styles.camera}
                barcodeScannerSettings={{
                  barcodeTypes: ['qr', 'ean13', 'ean8', 'code128', 'code39'],
                }}
                onBarcodeScanned={handleBarCodeScanned}
              />
              <View style={styles.scanOverlay}>
                <Animated.View
                  style={[
                    styles.scanFrame,
                    { transform: [{ scale: pulseAnim }] },
                  ]}
                />
              </View>
              <Pressable
                style={styles.closeScanButton}
                onPress={() => setIsScanning(false)}
              >
                <Ionicons name="close" size={24} color="#ffffff" />
              </Pressable>
            </View>
          ) : (
            <View style={styles.scanActions}>
              <Pressable
                style={[styles.scanButton, { backgroundColor: theme.primary }]}
                onPress={() => setIsScanning(true)}
              >
                <Ionicons name="qr-code" size={32} color="#ffffff" />
                <Text style={styles.scanButtonText}>Scan QR/Barcode</Text>
              </Pressable>
              <Pressable
                style={[styles.manualButton, { backgroundColor: theme.cardAlt }]}
                onPress={() => setShowManualEntry(true)}
              >
                <Ionicons name="keypad-outline" size={24} color={theme.text} />
                <Text style={[styles.manualButtonText, { color: theme.text }]}>
                  Enter SKU Manually
                </Text>
              </Pressable>
            </View>
          )}
        </Card>

        {/* Scanned Items */}
        {scanSession.length > 0 ? (
          <>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Scanned Items
            </Text>
            {scanSession.map((item) => (
              <ScanItem
                key={item.productId}
                item={item}
                onUpdateQuantity={(qty) => updateScanQuantity(item.productId, qty)}
                onRemove={() => removeFromScanSession(item.productId)}
              />
            ))}

            {/* Staff Assignment */}
            <StaffSelector
              staff={staffMembers}
              selectedStaff={selectedResponsible}
              onSelect={setSelectedResponsible}
            />

            {/* Total & Create Invoice */}
            <Card style={styles.totalCard} variant="elevated">
              <View style={styles.totalRow}>
                <Text style={[styles.totalLabel, { color: theme.textSecondary }]}>
                  Total Amount
                </Text>
                <Text style={[styles.totalValue, { color: theme.primary }]}>
                  ${totalAmount.toFixed(2)}
                </Text>
              </View>
              <View style={styles.totalDivider} />
              <View style={styles.itemCountRow}>
                <Ionicons name="cube-outline" size={18} color={theme.textSecondary} />
                <Text style={[styles.itemCountText, { color: theme.textSecondary }]}>
                  {scanSession.reduce((sum, item) => sum + item.quantity, 0)} total units
                </Text>
              </View>
              <Button
                title="Create Invoice"
                onPress={handleCreateInvoice}
                icon="receipt-outline"
                fullWidth
                style={{ marginTop: 16 }}
              />
            </Card>
          </>
        ) : (
          <View style={styles.emptyContainer}>
            <EmptyState
              icon="cube-outline"
              title="No Products Scanned"
              description="Start scanning product QR codes or enter SKU manually to add items to your invoice."
            />
          </View>
        )}

        <View style={{ height: 120 }} />
      </Animated.ScrollView>

      {/* Product Modal */}
      <Modal visible={showProductModal} transparent animationType="slide">
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowProductModal(false)}
        />
        <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
          <View style={styles.modalHandle} />
          {scannedProduct && (
            <>
              <View style={styles.productHeader}>
                <Badge
                  label={
                    scannedProduct.quantity === 0
                      ? 'Out of Stock'
                      : scannedProduct.quantity <= scannedProduct.minStock
                      ? 'Low Stock'
                      : 'In Stock'
                  }
                  variant={
                    scannedProduct.quantity === 0
                      ? 'error'
                      : scannedProduct.quantity <= scannedProduct.minStock
                      ? 'warning'
                      : 'success'
                  }
                />
              </View>
              <Text style={[styles.productName, { color: theme.text }]}>
                {scannedProduct.name}
              </Text>
              <Text style={[styles.productSku, { color: theme.textTertiary }]}>
                SKU: {scannedProduct.sku}
              </Text>
              <Text style={[styles.productPrice, { color: theme.primary }]}>
                ${scannedProduct.price.toFixed(2)} per unit
              </Text>

              <View style={styles.quantitySection}>
                <Text style={[styles.quantityLabel, { color: theme.textSecondary }]}>
                  Quantity
                </Text>
                <View style={styles.quantityControls}>
                  <Pressable
                    style={[styles.qtyButton, { backgroundColor: theme.cardAlt }]}
                    onPress={() => setQuantity(String(Math.max(1, parseInt(quantity) - 1)))}
                  >
                    <Ionicons name="remove" size={24} color={theme.text} />
                  </Pressable>
                  <TextInput
                    value={quantity}
                    onChangeText={setQuantity}
                    keyboardType="numeric"
                    style={[
                      styles.qtyInput,
                      { color: theme.text, borderColor: theme.border },
                    ]}
                  />
                  <Pressable
                    style={[styles.qtyButton, { backgroundColor: theme.cardAlt }]}
                    onPress={() => setQuantity(String(parseInt(quantity) + 1))}
                  >
                    <Ionicons name="add" size={24} color={theme.text} />
                  </Pressable>
                </View>
              </View>

              <View style={styles.lineTotalRow}>
                <Text style={[styles.lineTotalLabel, { color: theme.textSecondary }]}>
                  Line Total
                </Text>
                <Text style={[styles.lineTotalValue, { color: theme.text }]}>
                  ${(scannedProduct.price * (parseInt(quantity) || 1)).toFixed(2)}
                </Text>
              </View>

              <Button
                title="Add to Invoice"
                onPress={handleAddProduct}
                icon="add-circle-outline"
                fullWidth
              />
            </>
          )}
        </View>
      </Modal>

      {/* Manual Entry Modal */}
      <Modal visible={showManualEntry} transparent animationType="slide">
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowManualEntry(false)}
        />
        <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
          <View style={styles.modalHandle} />
          <Text style={[styles.modalTitle, { color: theme.text }]}>
            Enter Product SKU
          </Text>
          <TextInput
            value={manualSku}
            onChangeText={setManualSku}
            placeholder="e.g., WH-001"
            placeholderTextColor={theme.textTertiary}
            autoCapitalize="characters"
            style={[
              styles.skuInput,
              {
                color: theme.text,
                backgroundColor: theme.cardAlt,
                borderColor: theme.border,
              },
            ]}
          />
          <View style={styles.modalButtons}>
            <Button
              title="Cancel"
              onPress={() => setShowManualEntry(false)}
              variant="outline"
              style={{ flex: 1, marginRight: 8 }}
            />
            <Button
              title="Search"
              onPress={handleManualSearch}
              icon="search-outline"
              style={{ flex: 1, marginLeft: 8 }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  headerContent: {},
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#ffffff',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  clearText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 4,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  scannerCard: {
    marginBottom: 20,
    padding: 0,
    overflow: 'hidden',
  },
  cameraContainer: {
    height: 280,
    position: 'relative',
  },
  camera: {
    flex: 1,
  },
  scanOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  scanFrame: {
    width: 200,
    height: 200,
    borderWidth: 3,
    borderColor: '#d97706',
    borderRadius: 16,
  },
  closeScanButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanActions: {
    padding: 20,
    alignItems: 'center',
  },
  scanButton: {
    width: '100%',
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  scanButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 8,
  },
  manualButton: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 12,
  },
  manualButtonText: {
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  totalCard: {
    marginTop: 16,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 15,
  },
  totalValue: {
    fontSize: 28,
    fontWeight: '800',
  },
  totalDivider: {
    height: 1,
    backgroundColor: '#e5e5e5',
    marginVertical: 12,
  },
  itemCountRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemCountText: {
    fontSize: 14,
    marginLeft: 6,
  },
  emptyContainer: {
    flex: 1,
    minHeight: 300,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#e5e5e5',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  productHeader: {
    marginBottom: 12,
  },
  productName: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4,
  },
  productSku: {
    fontSize: 14,
    marginBottom: 8,
  },
  productPrice: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 20,
  },
  quantitySection: {
    marginBottom: 16,
  },
  quantityLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyInput: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    minWidth: 80,
    marginHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 2,
    borderRadius: 12,
  },
  lineTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e5e5',
    marginBottom: 16,
  },
  lineTotalLabel: {
    fontSize: 15,
  },
  lineTotalValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  skuInput: {
    fontSize: 18,
    padding: 16,
    borderWidth: 2,
    borderRadius: 12,
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
  },
});