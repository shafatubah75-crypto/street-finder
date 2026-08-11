import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Pressable,
} from 'react-native';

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

export interface VendorRegistrationProps {
  onRegisterSuccess: (vendor: Vendor) => void;
}

const isValidEmail = (email: string): boolean => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

export default function VendorRegistration({ onRegisterSuccess }: VendorRegistrationProps) {
  const [form, setForm] = useState({
    name: '',
    category: '',
    description: '',
    email: '',
    address: '',
    town: '',
    image: '',
    latitude: '',
    longitude: '',
  });
  const [verifying, setVerifying] = useState(false);
  const [verifiedAddress, setVerifiedAddress] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const verifyAddress = async () => {
    if (!form.address.trim()) {
      Alert.alert('Address Required', 'Please enter an address to verify.');
      return;
    }

    setVerifying(true);
    setVerifiedAddress('');

    try {
      const query = encodeURIComponent(
        `${form.address.trim()}${form.town.trim() ? `, ${form.town.trim()}` : ''}`
      );
      console.log('Verifying address:', query);
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${query}`
      );
      console.log('Nominatim response status:', response.status);
      const data = await response.json();
      console.log('Nominatim data:', data);

      if (data && data.length > 0) {
        const place = data[0];
        setForm((prev) => ({
          ...prev,
          latitude: place.lat,
          longitude: place.lon,
        }));
        setVerifiedAddress(place.display_name || form.address);
        Alert.alert('✅ Address Verified', 'Coordinates found! You can now submit.');
      } else {
        Alert.alert(
          '❌ Address Not Found',
          'Could not verify that address. Try adding the town/city or a nearby landmark.'
        );
      }
    } catch (error) {
      console.warn('Address verification failed:', error);
      Alert.alert('⚠️ Verification Error', 'Something went wrong. Check your connection and try again.');
    } finally {
      setVerifying(false);
    }
  };

  const handleSubmit = async () => {
    if (!form.name || !form.category || !form.email || !form.address) {
      Alert.alert('Error', 'Please fill in all required fields (*).');
      return;
    }
    if (!isValidEmail(form.email)) {
      Alert.alert('Error', 'Please enter a valid email address.');
      return;
    }
    const lat = parseFloat(form.latitude);
    const lng = parseFloat(form.longitude);
    if (isNaN(lat) || isNaN(lng)) {
      Alert.alert('⚠️ Location Missing', 'Please verify your address first.');
      return;
    }

    setIsSubmitting(true);

    await new Promise((resolve) => setTimeout(resolve, 800));

    const newVendor: Vendor = {
      id: Date.now().toString(),
      name: form.name.trim(),
      category: form.category.trim(),
      description: form.description.trim() || form.category.trim(),
      address: form.address.trim(),
      town: form.town.trim() || 'Unknown',
      image: form.image.trim() || 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=500',
      rating: 5.0,
      reviews: 0,
      coords: { latitude: lat, longitude: lng },
      isUserAdded: true,
    };
    onRegisterSuccess(newVendor);
    setIsSubmitting(false);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Add Your Vendor 🍽️</Text>
      <Text style={styles.subtitle}>
        Register your food truck or restaurant to appear on the map.
      </Text>

      <Text style={styles.label}>Name *</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. Chez Maman Soya"
        value={form.name}
        onChangeText={(v) => updateField('name', v)}
      />

      <Text style={styles.label}>Category *</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. Grill, Fish & Seafood, Traditional..."
        value={form.category}
        onChangeText={(v) => updateField('category', v)}
      />

      <Text style={styles.label}>Description</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Tell customers what you serve..."
        value={form.description}
        onChangeText={(v) => updateField('description', v)}
        multiline
        numberOfLines={3}
      />

      <Text style={styles.label}>Email *</Text>
      <TextInput
        style={styles.input}
        placeholder="you@example.com"
        autoCapitalize="none"
        keyboardType="email-address"
        value={form.email}
        onChangeText={(v) => updateField('email', v)}
      />

      <Text style={styles.label}>Address *</Text>
      <TextInput
        style={styles.input}
        placeholder="Street, neighbourhood, landmarks..."
        value={form.address}
        onChangeText={(v) => updateField('address', v)}
      />

      <TouchableOpacity
        style={[styles.verifyButton, verifying && styles.verifyButtonDisabled]}
        onPress={verifyAddress}
        disabled={verifying}
      >
        {verifying ? (
          <ActivityIndicator color="#fff" size="small" />
        ) : (
          <Text style={styles.verifyButtonText}>📍 Verify Address</Text>
        )}
      </TouchableOpacity>

      {verifiedAddress ? (
        <Text style={styles.verifiedText}>✅ {verifiedAddress}</Text>
      ) : null}

      <Text style={styles.label}>Town *</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. Douala, Yaoundé, Bafoussam..."
        value={form.town}
        onChangeText={(v) => updateField('town', v)}
      />

      <Text style={styles.label}>Image URL</Text>
      <TextInput
        style={styles.input}
        placeholder="https://example.com/photo.jpg"
        autoCapitalize="none"
        value={form.image}
        onChangeText={(v) => updateField('image', v)}
      />

      <View style={styles.coordsContainer}>
        <Text style={styles.coordsText}>Latitude: {form.latitude || '—'}</Text>
        <Text style={styles.coordsText}>Longitude: {form.longitude || '—'}</Text>
      </View>

      {/* ─── RESPONSIVE SUBMIT BUTTON ─── */}
      <View style={styles.buttonWrapper}>
        <Pressable
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed,
            isSubmitting && styles.buttonDisabled,
          ]}
          onPress={handleSubmit}
          disabled={isSubmitting}
          accessibilityLabel="Submit registration"
        >
          {isSubmitting ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.buttonText}>Submit Registration</Text>
          )}
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#777',
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginTop: 14,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    backgroundColor: '#fafafa',
    color: '#333',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  verifyButton: {
    marginTop: 10,
    backgroundColor: '#4A90D9',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 46,
  },
  verifyButtonDisabled: {
    opacity: 0.6,
  },
  verifyButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold',
  },
  verifiedText: {
    marginTop: 8,
    fontSize: 13,
    color: '#2E7D32',
    fontWeight: '600',
  },
  coordsContainer: {
    marginTop: 14,
    padding: 12,
    backgroundColor: '#F0F4FF',
    borderRadius: 8,
  },
  coordsText: {
    fontSize: 13,
    color: '#333',
    marginVertical: 2,
  },
  buttonWrapper: {
    marginTop: 20,
    marginBottom: 10,
  },
  button: {
    backgroundColor: '#FF6347',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 54,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonPressed: {
    transform: [{ scale: 0.97 }],
    opacity: 0.9,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

