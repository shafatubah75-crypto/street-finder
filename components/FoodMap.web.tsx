// components/FoodMap.web.tsx
import React from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Vendor {
  id: string;
  name: string;
  category: string;
  town: string;
  rating: number;
  reviews: number;
  coords: { latitude: number; longitude: number };
  image: string;
  description: string;
  phone?: string;
  address?: string;
}

interface FoodMapProps {
  region?: { latitude: number; longitude: number; latitudeDelta: number; longitudeDelta: number };
  vendors?: Vendor[];
  onSelectVendor?: (vendor: Vendor) => void;
}

export default function FoodMap({ region, vendors, onSelectVendor }: FoodMapProps) {
  return (
    <View style={styles.container}>
      {/* Map fallback banner */}
      <View style={styles.webMapFallback}>
        <Ionicons name="map-outline" size={48} color="#999" />
        <Text style={styles.webMapText}>
          Interactive map view is optimized for iOS & Android devices.
        </Text>
      </View>

      {/* Vendor list fallback for web */}
      <View style={styles.vendorListContainer}>
        <Text style={styles.listTitle}>Nearby Vendors ({vendors?.length || 0})</Text>
        <FlatList
          data={vendors || []}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.vendorCard} onPress={() => onSelectVendor?.(item)}>
              <Image source={{ uri: item.image }} style={styles.vendorImage} />
              <View style={styles.vendorInfo}>
                <Text style={styles.vendorName}>{item.name}</Text>
                <Text style={styles.vendorCategory}>{item.category}</Text>
                <View style={styles.ratingRow}>
                  <Ionicons name="star" size={14} color="#FFD700" />
                  <Text style={styles.ratingText}>{item.rating} ({item.reviews} reviews)</Text>
                </View>
                <Text numberOfLines={2} style={styles.vendorDesc}>{item.description}</Text>
              </View>
            </TouchableOpacity>
          )}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  webMapFallback: {
    height: 250,
    backgroundColor: '#e5e7eb',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  webMapText: {
    marginTop: 10,
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
  },
  vendorListContainer: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f9f9f9',
  },
  listTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  vendorCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  vendorImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  vendorInfo: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  vendorName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  vendorCategory: {
    fontSize: 12,
    color: '#FF6347',
    fontWeight: '600',
    marginVertical: 2,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 2,
  },
  ratingText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  vendorDesc: {
    fontSize: 12,
    color: '#777',
    marginTop: 2,
  },
});

