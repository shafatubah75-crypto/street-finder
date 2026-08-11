import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Map, Camera, Marker } from '@maplibre/maplibre-react-native';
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
  isUserAdded?: boolean;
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
  onSelectVendor: (vendor: Vendor) => void;
}

export default function FoodMap({ region, vendors, onSelectVendor }: FoodMapProps) {
  const center: [number, number] = [region.longitude, region.latitude];
  const zoom = 12;

  return (
    <View style={styles.container}>
      <Map
        style={styles.map}
        mapStyle="https://tiles.stadiamaps.com/tiles/alidade_smooth.json"
        logo={false}
      >
        <Camera center={center} zoom={zoom} />
        {vendors.map((vendor) => (
          <Marker
            key={vendor.id}
            id={vendor.id}
            lngLat={[vendor.coords.longitude, vendor.coords.latitude]}
            onPress={() => onSelectVendor(vendor)}
          >
            <View style={styles.marker}>
              <Ionicons name="restaurant" size={20} color="#FF6347" />
            </View>
          </Marker>
        ))}
      </Map>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  marker: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 6,
    borderWidth: 2,
    borderColor: '#FF6347',
  },
});
