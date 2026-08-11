import React from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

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
  region: {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  };
  vendors: Vendor[];
  onSelectVendor?: (vendor: Vendor) => void;
}

export default function FoodMap({ region, vendors, onSelectVendor }: FoodMapProps) {
  return (
    <View style={styles.container}>
      <MapView
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={region}
        showsUserLocation
        showsMyLocationButton
      >
        {vendors.map((vendor) => (
          <Marker
            key={vendor.id}
            coordinate={vendor.coords}
            title={vendor.name}
            description={vendor.category}
            onPress={() => onSelectVendor?.(vendor)}
          />
        ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { width: '100%', height: '100%' },
});

