import React, { useState } from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  TextInput,
  Alert,
  Linking,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { API_BASE_URL } from '../lib/config'; // <-- import the base URL

// ─── Interfaces ──────────────────────────────────────────────────────────
export interface Vendor {
  id: string;
  name: string;
  category: string;
  town: string;
  rating: number;
  reviews: number;
  coords: { latitude: number; longitude: number };
  image: string;
  description: string;
  isUserAdded?: boolean;
  phone?: string;
  address?: string;
}

export interface BookingModalProps {
  vendor: Vendor | null;
  visible: boolean;
  onClose: () => void;
}

// ─── Mock Data ──────────────────────────────────────────────────────────
const MOCK_MENU = [
  { id: 'm1', name: 'Signature Dish', price: '5,000 FCFA' },
  { id: 'm2', name: 'Combo Plate', price: '6,500 FCFA' },
  { id: 'm3', name: 'Side Item & Drink', price: '2,000 FCFA' },
];

const PAYMENT_OPTIONS = [
  { id: 'mobile', label: '📱 Mobile Money' },
  { id: 'orange', label: '🟧 Orange Money' },
  { id: 'card', label: '💳 True Card' },
  { id: 'onsite', label: '🏪 Onsite Payment' },
];

// ─── Main Component ────────────────────────────────────────────────────
export default function BookingModal({ vendor, visible, onClose }: BookingModalProps) {
  // Order form state
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [isFullyBooked, setIsFullyBooked] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<string | null>(null);

  // Payment screen state
  const [showPaymentScreen, setShowPaymentScreen] = useState(false);
  const [isPaid, setIsPaid] = useState(false);

  if (!vendor) return null;

  // ─── Toggle menu item selection ─────────────────────────────────────
  const toggleItem = (itemId: string) => {
    setSelectedItems((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    );
  };

  // ─── Proceed to payment screen ──────────────────────────────────────
  const proceedToPayment = () => {
    if (isFullyBooked || !paymentMethod) return;
    setShowPaymentScreen(true);
  };

  // ─── Execute payment (send order to backend, then open URL) ────────
  const handlePayNow = async () => {
    // Build order payload
    const orderData = {
      vendorId: vendor.id,
      items: selectedItems.map(id => MOCK_MENU.find(m => m.id === id)),
      date: selectedDate,
      time: selectedTime,
      paymentMethod: paymentMethod,
      // optional: customerEmail, customerPhone – you can collect them if you add fields
    };

    try {
      const response = await fetch(`${API_BASE_URL}/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
      });
      const result = await response.json();

      if (!response.ok) {
        Alert.alert('Error', result.error || 'Order failed');
        return;
      }

      // ─── Onsite payment: just show success ────────────────────────
      if (paymentMethod === 'onsite') {
        setIsPaid(true);
        setTimeout(resetAndClose, 2000);
        return;
      }

      // ─── Online payment: open the payment URL from backend ────────
      if (result.paymentUrl) {
        const supported = await Linking.canOpenURL(result.paymentUrl);
        if (supported) {
          await Linking.openURL(result.paymentUrl);
          // Close modal after opening (user will return later)
          resetAndClose();
          Alert.alert(
            'Payment Started',
            'Please complete the payment in your browser.'
          );
        } else {
          Alert.alert('Error', 'Cannot open payment page.');
        }
      } else {
        // Fallback – if no paymentUrl, use our hardcoded one (optional)
        const fallbackUrl = {
          mobile: 'https://pay.mobilemoney.cm/checkout',
          orange: 'https://pay.orangemoney.cm/checkout',
          card: 'https://pay.truecard.cm/process',
        }[paymentMethod || ''];
        if (fallbackUrl) {
          await Linking.openURL(fallbackUrl);
          resetAndClose();
        } else {
          // No URL – just show success
          setIsPaid(true);
          setTimeout(resetAndClose, 2000);
        }
      }
    } catch {
      Alert.alert('Network Error', 'Could not reach the server.');
    }
  };

  // ─── Reset all states and close ─────────────────────────────────────
  const resetAndClose = () => {
    setSelectedItems([]);
    setSelectedDate('');
    setSelectedTime('');
    setIsFullyBooked(false);
    setPaymentMethod(null);
    setShowPaymentScreen(false);
    setIsPaid(false);
    onClose();
  };

  // ─── Compute total price ────────────────────────────────────────────
  const totalPrice = selectedItems.reduce((sum, itemId) => {
    const menuItem = MOCK_MENU.find((m) => m.id === itemId);
    const price = menuItem ? parseInt(menuItem.price.replace(/,/g, '').replace(' FCFA', '')) : 0;
    return sum + price;
  }, 0);

  const canOrder = selectedItems.length > 0 && !isFullyBooked && paymentMethod !== null;

  // ─── Render ──────────────────────────────────────────────────────────
  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {isPaid ? (
            // ─── SUCCESS SCREEN ───
            <View style={styles.successBox}>
              <Ionicons name="checkmark-circle" size={60} color="#4CAF50" />
              <Text style={styles.successText}>✅ Order Confirmed!</Text>
              <Text style={styles.subSuccess}>
                {selectedDate && selectedTime
                  ? `Pickup: ${selectedDate} at ${selectedTime}`
                  : 'Show your code at the counter.'}
                {paymentMethod &&
                  `\nPayment: ${PAYMENT_OPTIONS.find((p) => p.id === paymentMethod)?.label}`}
              </Text>
              {paymentMethod === 'onsite' && (
                <Text style={styles.subSuccess}>Pay when you arrive.</Text>
              )}
              <TouchableOpacity style={styles.closeButton} onPress={resetAndClose}>
                <Text style={styles.closeButtonText}>Close</Text>
              </TouchableOpacity>
            </View>
          ) : showPaymentScreen ? (
            // ─── PAYMENT SCREEN ───
            <ScrollView style={styles.paymentScroll}>
              <Text style={styles.paymentTitle}>💳 Payment Summary</Text>
              <View style={styles.orderSummary}>
                <Text style={styles.summaryLabel}>Vendor</Text>
                <Text style={styles.summaryValue}>{vendor.name}</Text>

                <Text style={styles.summaryLabel}>Items</Text>
                {selectedItems.map((itemId) => {
                  const item = MOCK_MENU.find((m) => m.id === itemId);
                  return (
                    <Text key={itemId} style={styles.summaryItem}>
                      • {item?.name} – {item?.price}
                    </Text>
                  );
                })}

                <Text style={styles.summaryLabel}>Total</Text>
                <Text style={styles.totalPrice}>{totalPrice.toLocaleString()} FCFA</Text>

                <Text style={styles.summaryLabel}>Payment Method</Text>
                <Text style={styles.summaryValue}>
                  {PAYMENT_OPTIONS.find((p) => p.id === paymentMethod)?.label}
                </Text>

                <Text style={styles.summaryLabel}>Pickup</Text>
                <Text style={styles.summaryValue}>
                  {selectedDate || 'Not set'} {selectedTime ? `at ${selectedTime}` : ''}
                </Text>

                <Text style={styles.summaryLabel}>Address</Text>
                <Text style={styles.summaryValue}>{vendor.address || vendor.town}</Text>
              </View>

              <View style={styles.paymentActions}>
                <TouchableOpacity
                  style={styles.cancelPaymentButton}
                  onPress={() => setShowPaymentScreen(false)}
                >
                  <Text style={styles.cancelPaymentText}>Go Back</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.payNowButton} onPress={handlePayNow}>
                  <Text style={styles.payNowText}>
                    {paymentMethod === 'onsite' ? 'Confirm Onsite Payment' : 'Pay Now'}
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          ) : (
            // ─── ORDER FORM ───
            <>
              <Text style={styles.vendorName}>{vendor.name}</Text>
              <Text style={styles.subtitle}>Pre-Order for Instant Pickup</Text>

              {/* Date & Time */}
              <View style={styles.dateTimeRow}>
                <TextInput
                  style={[styles.input, styles.dateInput]}
                  placeholder="Date (DD/MM/YYYY)"
                  value={selectedDate}
                  onChangeText={setSelectedDate}
                />
                <TextInput
                  style={[styles.input, styles.timeInput]}
                  placeholder="Time"
                  value={selectedTime}
                  onChangeText={setSelectedTime}
                />
              </View>

              {/* Fully Booked Toggle */}
              <TouchableOpacity
                style={[styles.toggleButton, isFullyBooked && styles.toggleActive]}
                onPress={() => setIsFullyBooked((prev) => !prev)}
              >
                <Text style={styles.toggleText}>
                  {isFullyBooked ? '⛔ Fully Booked Today' : '✅ Accepting Orders'}
                </Text>
              </TouchableOpacity>

              {/* Menu */}
              <FlatList
                data={MOCK_MENU}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                renderItem={({ item }) => {
                  const isSelected = selectedItems.includes(item.id);
                  return (
                    <TouchableOpacity
                      style={[styles.menuItem, isSelected && styles.selectedItem]}
                      onPress={() => toggleItem(item.id)}
                    >
                      <Text style={styles.itemText}>{item.name}</Text>
                      <Text style={styles.itemPrice}>{item.price}</Text>
                    </TouchableOpacity>
                  );
                }}
              />

              {/* Payment Options */}
              <View style={styles.paymentContainer}>
                <Text style={styles.paymentLabel}>Payment Method</Text>
                <View style={styles.paymentOptionsRow}>
                  {PAYMENT_OPTIONS.map((option) => {
                    const isSelected = paymentMethod === option.id;
                    return (
                      <TouchableOpacity
                        key={option.id}
                        style={[styles.paymentOption, isSelected && styles.paymentOptionSelected]}
                        onPress={() => setPaymentMethod(option.id)}
                      >
                        <Text style={styles.paymentOptionText}>{option.label}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Contact Info */}
              <View style={styles.contactContainer}>
                <Text style={styles.contactLabel}>📍 Contactless Pickup</Text>
                <Text style={styles.contactText}>{vendor.address || vendor.town}</Text>
                {vendor.phone ? <Text style={styles.contactText}>{vendor.phone}</Text> : null}
              </View>

              {/* Action Buttons */}
              <View style={styles.actionRow}>
                <TouchableOpacity style={styles.cancelButton} onPress={resetAndClose}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.confirmButton, !canOrder && styles.confirmButtonDisabled]}
                  onPress={proceedToPayment}
                  disabled={!canOrder}
                >
                  <Text style={styles.confirmText}>
                    {isFullyBooked ? 'Unavailable' : 'Proceed to Payment'}
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

// ─── Styles (same as before) ──────────────────────────────────────────
const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '90%',
  },
  // ─── Order Form Styles ──────────────────────────────────────────────
  vendorName: { fontSize: 20, fontWeight: 'bold' },
  subtitle: { fontSize: 14, color: '#666', marginBottom: 15 },
  dateTimeRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    backgroundColor: '#fafafa',
  },
  dateInput: { flex: 2 },
  timeInput: { flex: 1 },
  toggleButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#4CAF50',
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    marginBottom: 15,
  },
  toggleActive: {
    backgroundColor: '#FFEBEE',
    borderColor: '#D32F2F',
  },
  toggleText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#eee',
    marginBottom: 10,
  },
  selectedItem: { borderColor: '#FF6347', backgroundColor: '#FFF5F5' },
  itemText: { fontSize: 16, fontWeight: '500' },
  itemPrice: { fontSize: 16, fontWeight: 'bold', color: '#FF6347' },
  paymentContainer: { marginVertical: 10 },
  paymentLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  paymentOptionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  paymentOption: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ccc',
    backgroundColor: '#f5f5f5',
    marginRight: 8,
    marginBottom: 8,
  },
  paymentOptionSelected: {
    borderColor: '#FF6347',
    backgroundColor: '#FF6347',
  },
  paymentOptionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  contactContainer: {
    marginVertical: 10,
    padding: 10,
    backgroundColor: '#f8f8f8',
    borderRadius: 8,
  },
  contactLabel: { fontWeight: 'bold', fontSize: 16, marginBottom: 4 },
  contactText: { fontSize: 14, color: '#444', marginTop: 2 },
  actionRow: { flexDirection: 'row', gap: 10, marginTop: 15 },
  cancelButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
  },
  cancelText: { color: '#333', fontWeight: 'bold' },
  confirmButton: {
    flex: 2,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#FF6347',
    alignItems: 'center',
  },
  confirmButtonDisabled: { backgroundColor: '#ccc' },
  confirmText: { color: '#fff', fontWeight: 'bold' },

  // ─── Payment Screen Styles ──────────────────────────────────────────
  paymentScroll: { maxHeight: '90%' },
  paymentTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  orderSummary: {
    backgroundColor: '#f8f8f8',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
  },
  summaryLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginTop: 10,
    marginBottom: 2,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#222',
    marginBottom: 4,
  },
  summaryItem: {
    fontSize: 14,
    color: '#444',
    marginLeft: 8,
  },
  totalPrice: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF6347',
    marginBottom: 4,
  },
  paymentActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  cancelPaymentButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
  },
  cancelPaymentText: { color: '#333', fontWeight: 'bold' },
  payNowButton: {
    flex: 2,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#4CAF50',
    alignItems: 'center',
  },
  payNowText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },

  // ─── Success Screen Styles ──────────────────────────────────────────
  successBox: { padding: 20, alignItems: 'center' },
  successText: { fontSize: 22, fontWeight: 'bold', color: '#4CAF50', marginTop: 10 },
  subSuccess: { fontSize: 14, color: '#666', marginTop: 5, textAlign: 'center' },
  closeButton: {
    marginTop: 20,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#FF6347',
    alignItems: 'center',
    width: '50%',
  },
  closeButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});