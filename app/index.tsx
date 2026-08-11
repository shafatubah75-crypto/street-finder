import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  useWindowDimensions,
  SafeAreaView,
  Alert
} from 'react-native';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';

import FoodMap from '../components/FoodMap';
import BookingModal from '../components/BookingModal';
import VendorRegistration from '../components/VendorRegistration';
import { API_BASE_URL } from '../lib/config';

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

// ======== City centre coordinates ========
const CITY_COORDS = {
  Douala:    { lat: 4.0511, lng: 9.7679 },
  Yaoundé:   { lat: 3.8480, lng: 11.5021 },
  Bafoussam: { lat: 5.4778, lng: 10.4176 },
  Bamenda:   { lat: 5.9631, lng: 10.1591 },
  Garoua:    { lat: 9.3012, lng: 13.3964 },
};

const randomOffset = () => (Math.random() - 0.5) * 0.015;

// ======== Offline fallback vendors (food trucks + restaurants) ========
const INITIAL_VENDORS: Vendor[] = [
  {
    id: '1',
    name: "Maison du Poisson Braisé",
    category: "Fish & Grill",
    town: 'Douala',
    rating: 4.9,
    reviews: 312,
    coords: { latitude: 4.0511, longitude: 9.7679 },
    image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=500',
    description: 'Fresh grilled captain fish served with miondo, plantain, and fiery pepper sauce.',
    isUserAdded: false,
  },
  {
    id: '2',
    name: 'Soya & Poulet DG Spot',
    category: 'Grill & Stew',
    town: 'Yaoundé',
    rating: 4.8,
    reviews: 189,
    coords: { latitude: 3.8480, longitude: 11.5021 },
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=500',
    description: 'Authentic spiced beef skewers (Soya) and Director General fried plantain chicken.',
    isUserAdded: false,
  },
  {
    id: '3',
    name: 'Taro & Sauce Jaune Palace',
    category: 'Traditional',
    town: 'Bafoussam',
    rating: 4.9,
    reviews: 95,
    coords: { latitude: 5.4778, longitude: 10.4176 },
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500',
    description: 'Pounded taro root served with smooth, fragrant yellow soup and limestone-spiced palm oil.',
    isUserAdded: false,
  },
  {
    id: '4',
    name: 'Achu & Eru Kitchen',
    category: 'Soups & Fufu',
    town: 'Bamenda',
    rating: 4.7,
    reviews: 142,
    coords: { latitude: 5.9631, longitude: 10.1591 },
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500',
    description: 'Yellow Achu soup with cow skin, and traditional Eru served with soft waterfufu.',
    isUserAdded: false,
  },
  {
    id: '5',
    name: 'Kilishi & Kossam Express',
    category: 'Northern BBQ',
    town: 'Garoua',
    rating: 4.9,
    reviews: 220,
    coords: { latitude: 9.3012, longitude: 13.3964 },
    image: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=500',
    description: 'Sun-dried wafer-thin spicy beef Kilishi paired with freshly chilled sweetened Kossam yogurt.',
    isUserAdded: false,
  },
  {
    id: 'd1',
    name: 'ATMOSPHERE',
    category: 'Seafood & Grill',
    town: 'Douala',
    rating: 4.6,
    reviews: 180,
    coords: { latitude: CITY_COORDS.Douala.lat + randomOffset(), longitude: CITY_COORDS.Douala.lng + randomOffset() },
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500',
    description: 'African seafood & grill. Signature fried rice, grilled dishes & fresh seafood. ~5,000–20,000 FCFA/person.',
    address: 'Kotto joanesbourge, Douala',
    phone: '+237 6 74 14 92 30',
    isUserAdded: false,
  },
  {
    id: 'd2',
    name: 'Saga Africa',
    category: 'African & European',
    town: 'Douala',
    rating: 4.4,
    reviews: 150,
    coords: { latitude: CITY_COORDS.Douala.lat + randomOffset(), longitude: CITY_COORDS.Douala.lng + randomOffset() },
    image: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=500',
    description: 'African & European fusion. Pork dishes, garlic shrimp, smoked salmon salad, mixed meat plate. Moderate to high-end.',
    address: '3522, Douala',
    phone: '+237 6 96 00 18 32',
    isUserAdded: false,
  },
  {
    id: 'd3',
    name: 'Les Perroquets Restaurant',
    category: 'Local & Continental',
    town: 'Douala',
    rating: 4.3,
    reviews: 120,
    coords: { latitude: CITY_COORDS.Douala.lat + randomOffset(), longitude: CITY_COORDS.Douala.lng + randomOffset() },
    image: 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?w=500',
    description: 'Local Cameroonian & continental. Spicy pork chops, buffet & a-la-carte options. Moderate to high-end.',
    address: 'Rue Ngosso Din, Douala',
    phone: '+237 6 51 65 14 81',
    isUserAdded: false,
  },
  {
    id: 'd4',
    name: 'Mahima Restaurant',
    category: 'BBQ',
    town: 'Douala',
    rating: 4.2,
    reviews: 90,
    coords: { latitude: CITY_COORDS.Douala.lat + randomOffset(), longitude: CITY_COORDS.Douala.lng + randomOffset() },
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=500',
    description: 'BBQ. ~8,000 FCFA per person.',
    address: '2MCX+RJF, Douala',
    isUserAdded: false,
  },
  {
    id: 'd5',
    name: 'La Pirogue',
    category: 'Local & International',
    town: 'Douala',
    rating: 4.5,
    reviews: 70,
    coords: { latitude: CITY_COORDS.Douala.lat + randomOffset(), longitude: CITY_COORDS.Douala.lng + randomOffset() },
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500',
    description: 'Local & international dishes.',
    address: 'Douala-Limbé',
    isUserAdded: false,
  },
  {
    id: 'y1',
    name: 'Le Safoutier (Hilton Hotel)',
    category: 'International Buffet',
    town: 'Yaoundé',
    rating: 4.8,
    reviews: 200,
    coords: { latitude: CITY_COORDS.Yaoundé.lat + randomOffset(), longitude: CITY_COORDS.Yaoundé.lng + randomOffset() },
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500',
    description: 'International buffet with Cameroonian touches (ndolè, grilled gambas). Buffet from ~25,000 FCFA. Open 24/7.',
    address: 'Boulevard du 20 Mai, Yaoundé',
    isUserAdded: false,
  },
  {
    id: 'y2',
    name: 'Le Biniou',
    category: 'European Brasserie',
    town: 'Yaoundé',
    rating: 4.6,
    reviews: 130,
    coords: { latitude: CITY_COORDS.Yaoundé.lat + randomOffset(), longitude: CITY_COORDS.Yaoundé.lng + randomOffset() },
    image: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=500',
    description: 'European/French brasserie. Steak, wood-fired pizzas, salads. Mains ~11,000 FCFA.',
    address: 'near Lycée Charles Atangana, Bastos, Yaoundé',
    isUserAdded: false,
  },
  {
    id: 'y3',
    name: 'La Paillote',
    category: 'Asian / Vietnamese',
    town: 'Yaoundé',
    rating: 4.4,
    reviews: 100,
    coords: { latitude: CITY_COORDS.Yaoundé.lat + randomOffset(), longitude: CITY_COORDS.Yaoundé.lng + randomOffset() },
    image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=500',
    description: 'Pho, spring rolls, and other Vietnamese specialties.',
    address: '452 Rue Joseph Essono Balla, Yaoundé',
    isUserAdded: false,
  },
  {
    id: 'y4',
    name: 'Tchop & Yamo (Tchopetyamo)',
    category: 'Fast / Local',
    town: 'Yaoundé',
    rating: 4.5,
    reviews: 160,
    coords: { latitude: CITY_COORDS.Yaoundé.lat + randomOffset(), longitude: CITY_COORDS.Yaoundé.lng + randomOffset() },
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500',
    description: 'Fast casual local. Beignets, beans, fried chicken, juices, salads. From 1,500 FCFA.',
    address: 'Rue 1.750, Nouvelle Route Bastos, Yaoundé',
    phone: '+237 6 96 45 24 97',
    isUserAdded: false,
  },
  {
    id: 'y5',
    name: 'Maison Blanche',
    category: 'Seafood',
    town: 'Yaoundé',
    rating: 4.3,
    reviews: 85,
    coords: { latitude: CITY_COORDS.Yaoundé.lat + randomOffset(), longitude: CITY_COORDS.Yaoundé.lng + randomOffset() },
    image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=500',
    description: 'Grilled fish & seafood.',
    address: 'Rue Rodolphe Abessolo, Yaoundé',
    isUserAdded: false,
  },
  {
    id: 'b1',
    name: 'Buffet La Passion',
    category: 'Buffet',
    town: 'Bafoussam',
    rating: 4.2,
    reviews: 60,
    coords: { latitude: CITY_COORDS.Bafoussam.lat + randomOffset(), longitude: CITY_COORDS.Bafoussam.lng + randomOffset() },
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=500',
    description: 'Buffet at 2,500 FCFA, beer/juice at 1,000 FCFA.',
    address: 'derriere talotel, Bafoussam',
    isUserAdded: false,
  },
  {
    id: 'b2',
    name: 'café restaurant chez king’s',
    category: 'Diverse',
    town: 'Bafoussam',
    rating: 4.1,
    reviews: 40,
    coords: { latitude: CITY_COORDS.Bafoussam.lat + randomOffset(), longitude: CITY_COORDS.Bafoussam.lng + randomOffset() },
    image: 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?w=500',
    description: 'Diverse menu.',
    address: 'Djeumoun, Bafoussam',
    phone: '+237 6 96 95 18 23',
    isUserAdded: false,
  },
  {
    id: 'b3',
    name: 'HFC (Hot Fried Chicken)',
    category: 'Fast Food',
    town: 'Bafoussam',
    rating: 4.0,
    reviews: 35,
    coords: { latitude: CITY_COORDS.Bafoussam.lat + randomOffset(), longitude: CITY_COORDS.Bafoussam.lng + randomOffset() },
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500',
    description: 'Hot Fried Chicken.',
    address: 'FCP5+3X6, Bafoussam',
    phone: '+237 6 98 21 61 75',
    isUserAdded: false,
  },
  {
    id: 'b4',
    name: 'Restaurant NK',
    category: 'Cameroonian',
    town: 'Bafoussam',
    rating: 4.3,
    reviews: 55,
    coords: { latitude: CITY_COORDS.Bafoussam.lat + randomOffset(), longitude: CITY_COORDS.Bafoussam.lng + randomOffset() },
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500',
    description: 'Cameroonian cuisine.',
    address: '2, Toungang Hysacam, Bafoussam',
    phone: '+237 693 93 93 11',
    isUserAdded: false,
  },
  {
    id: 'b5',
    name: 'Grand Palace',
    category: 'Afropéenne',
    town: 'Bafoussam',
    rating: 4.2,
    reviews: 50,
    coords: { latitude: CITY_COORDS.Bafoussam.lat + randomOffset(), longitude: CITY_COORDS.Bafoussam.lng + randomOffset() },
    image: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=500',
    description: 'Afropéenne cuisine.',
    address: '100, carrefour face à face, Bafoussam',
    phone: '+237 693 93 93 11',
    isUserAdded: false,
  },
  {
    id: 'g1',
    name: 'Cuisine du Septentrion',
    category: 'Cameroonian',
    town: 'Garoua',
    rating: 4.7,
    reviews: 120,
    coords: { latitude: CITY_COORDS.Garoua.lat + randomOffset(), longitude: CITY_COORDS.Garoua.lng + randomOffset() },
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500',
    description: 'Grilled chicken (2,500 F), chicken Yassa (3,000 F), chicken Mayo Congolais (3,000 F), foléré sauté, zoom, okra, Senegalese rice, dibi, Eru. Online ordering & delivery.',
    phone: '(WhatsApp)',
    isUserAdded: false,
  },
  {
    id: 'g2',
    name: 'Caïman Village',
    category: 'Buffet / Burgers',
    town: 'Garoua',
    rating: 4.4,
    reviews: 80,
    coords: { latitude: CITY_COORDS.Garoua.lat + randomOffset(), longitude: CITY_COORDS.Garoua.lng + randomOffset() },
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500',
    description: 'Buffet (12pm–3pm, 3,000 F). Burgers, pizzas, ndolè, eru, okok.',
    isUserAdded: false,
  },
  {
    id: 'g3',
    name: 'LE FOUKET',
    category: 'Cameroonian',
    town: 'Garoua',
    rating: 4.5,
    reviews: 95,
    coords: { latitude: CITY_COORDS.Garoua.lat + randomOffset(), longitude: CITY_COORDS.Garoua.lng + randomOffset() },
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500',
    description: 'Brochettes, ndolé, DG, sautéed vegetables, okra sauce, salads, steak-frites.',
    address: 'Garoua',
    isUserAdded: false,
  },
  {
    id: 'm1',
    name: 'Dreamland Restaurant',
    category: 'African & Western',
    town: 'Bamenda',
    rating: 4.6,
    reviews: 140,
    coords: { latitude: CITY_COORDS.Bamenda.lat + randomOffset(), longitude: CITY_COORDS.Bamenda.lng + randomOffset() },
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500',
    description: 'Daily lunch buffet (3,500 FCFA/person), plus grills, salads, fish & soups.',
    address: 'Commercial Avenue, Centre ville, Bamenda',
    phone: '+237 6 77 66 60 60',
    isUserAdded: false,
  },
  {
    id: 'm2',
    name: 'Last supper Restaurant',
    category: 'African',
    town: 'Bamenda',
    rating: 4.3,
    reviews: 70,
    coords: { latitude: CITY_COORDS.Bamenda.lat + randomOffset(), longitude: CITY_COORDS.Bamenda.lng + randomOffset() },
    image: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=500',
    description: 'African cuisine.',
    address: '4 corners Bambui, Bamenda',
    phone: '+237 6 70 69 69 43',
    isUserAdded: false,
  },
  {
    id: 'm3',
    name: 'The Griddle Restaurant',
    category: 'Elevated African',
    town: 'Bamenda',
    rating: 4.4,
    reviews: 60,
    coords: { latitude: CITY_COORDS.Bamenda.lat + randomOffset(), longitude: CITY_COORDS.Bamenda.lng + randomOffset() },
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500',
    description: 'Fufu and kati kati, achu.',
    isUserAdded: false,
  },
  {
    id: 'm4',
    name: 'RitzKay Restaurant',
    category: 'Cameroonian',
    town: 'Bamenda',
    rating: 4.2,
    reviews: 45,
    coords: { latitude: CITY_COORDS.Bamenda.lat + randomOffset(), longitude: CITY_COORDS.Bamenda.lng + randomOffset() },
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500',
    description: 'Local dishes.',
    address: 'Bali Road, Bamenda',
    phone: '+237 6 56 87 58 12',
    isUserAdded: false,
  },
  {
    id: 'm5',
    name: 'New Century Restaurant',
    category: 'Cameroonian',
    town: 'Bamenda',
    rating: 4.1,
    reviews: 30,
    coords: { latitude: CITY_COORDS.Bamenda.lat + randomOffset(), longitude: CITY_COORDS.Bamenda.lng + randomOffset() },
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500',
    description: 'Cameroonian cuisine.',
    address: 'Commercial Avenue, Bamenda',
    phone: '+1 205-319-1273',
    isUserAdded: false,
  },
];

const TOWN_CATEGORIES = ['All', 'Douala', 'Yaoundé', 'Bafoussam', 'Bamenda', 'Garoua'];

export default function App() {
  const [activeTab, setActiveTab] = useState<'map' | 'register'>('map');
  const [vendors, setVendors] = useState<Vendor[]>(INITIAL_VENDORS);
  const [selectedVendorForBooking, setSelectedVendorForBooking] = useState<Vendor | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTown, setSelectedTown] = useState('All');
  const [loading, setLoading] = useState(true);
  const [mapRegion, setMapRegion] = useState({
    latitude: 4.0511,
    longitude: 9.7679,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  });

  const { width } = useWindowDimensions();
  const CARD_WIDTH = width * 0.8;

  // ─── Load vendors from backend (fallback to offline data) ──────────
  useEffect(() => {
    async function loadVendors() {
      try {
        const response = await fetch(`${API_BASE_URL}/vendors`);
        if (response.ok) {
          const data = await response.json();
          if (Array.isArray(data) && data.length > 0) {
            setVendors(data);
          }
        }
      } catch (error) {
        console.warn('Backend unreachable, using offline vendors.', error);
      }
    }
    loadVendors();
  }, []);

  // ─── Location ──────────────────────────────────────────────────────
  useEffect(() => {
    async function getLocation() {
      try {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          let location = await Location.getCurrentPositionAsync({});
          setMapRegion({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
          });
        }
      } catch (e) {
        console.warn('Location access failed:', e);
      } finally {
        setLoading(false);
      }
    }
    getLocation();
  }, []);

  // ─── Add vendor ────────────────────────────────────────────────────
  const handleVendorRegister = async (newVendor: Vendor) => {
    try {
      const response = await fetch(`${API_BASE_URL}/vendors`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newVendor),
      });
      if (response.ok) {
        const saved = await response.json();
        setVendors(prev => [saved, ...prev]);
        setActiveTab('map');
      } else {
        Alert.alert('Error', 'Registration failed');
      }
    } catch {
      Alert.alert('Network Error', 'Could not reach the server.');
    }
  };

  // ─── Delete vendor ─────────────────────────────────────────────────
  const handleDeleteVendor = async (vendorId: string, vendorName: string) => {
    Alert.alert(
      "Delete Vendor",
      `Delete "${vendorName}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const response = await fetch(`${API_BASE_URL}/vendors/${vendorId}`, {
                method: 'DELETE',
              });
              if (response.ok) {
                setVendors(prev => prev.filter(v => v.id !== vendorId));
                if (selectedVendorForBooking?.id === vendorId) {
                  setSelectedVendorForBooking(null);
                }
              } else {
                Alert.alert('Error', 'Delete failed');
              }
            } catch {
              Alert.alert('Network Error', 'Could not delete vendor.');
            }
          }
        }
      ]
    );
  };

  // ─── Filter ────────────────────────────────────────────────────────
  const filteredVendors = vendors.filter(vendor => {
    const matchesSearch = vendor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          vendor.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          vendor.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTown = selectedTown === 'All' || vendor.town === selectedTown;
    return matchesSearch && matchesTown;
  });

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF6347" />
        <Text style={styles.loadingText}>Locating Cameroonian street food spots...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {activeTab === 'map' && (
        <View style={styles.mapContainer}>
          <FoodMap
            region={mapRegion}
            vendors={filteredVendors}
            onSelectVendor={(vendor) => setSelectedVendorForBooking(vendor)}
          />

          <View style={styles.floatingHeader}>
            <View style={styles.searchBarContainer}>
              <Ionicons name="search" size={20} color="#777" style={styles.searchIcon} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search Soya, Poisson Braisé, Eru..."
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesContainer}>
              {TOWN_CATEGORIES.map((town) => (
                <TouchableOpacity
                  key={town}
                  style={[
                    styles.categoryPill,
                    selectedTown === town && styles.activeCategoryPill
                  ]}
                  onPress={() => setSelectedTown(town)}
                >
                  <Text style={[
                    styles.categoryText,
                    selectedTown === town && styles.activeCategoryText
                  ]}>{town}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <ScrollView
            horizontal
            decelerationRate="fast"
            showsHorizontalScrollIndicator={false}
            snapToInterval={CARD_WIDTH + 20}
            snapToAlignment="center"
            style={styles.bottomScrollView}
            contentContainerStyle={styles.bottomScrollContent}
          >
            {filteredVendors.map((vendor) => (
              <View key={vendor.id} style={[styles.card, { width: CARD_WIDTH }]}>
                <TouchableOpacity
                  activeOpacity={0.9}
                  style={styles.cardClickableArea}
                  onPress={() => setSelectedVendorForBooking(vendor)}
                >
                  <Image source={{ uri: vendor.image }} style={styles.cardImage} />
                  <View style={styles.cardContent}>
                    <View style={styles.headerRow}>
                      <Text numberOfLines={1} style={styles.cardTitle}>{vendor.name}</Text>
                      <Text style={styles.townBadge}>{vendor.town}</Text>
                    </View>
                    <View style={styles.ratingContainer}>
                      <Ionicons name="star" size={14} color="#FFD700" />
                      <Text style={styles.ratingText}>{vendor.rating} ({vendor.reviews} reviews)</Text>
                    </View>
                    <Text numberOfLines={2} style={styles.cardDescription}>{vendor.description}</Text>
                    <View style={styles.actionRow}>
                      <Text style={styles.orderBadge}>Tap to Pre-Order</Text>
                      <TouchableOpacity
                        onPress={() => handleDeleteVendor(vendor.id, vendor.name)}
                        style={styles.deleteIconButton}
                      >
                        <Ionicons name="trash-outline" size={18} color="#D9534F" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      {activeTab === 'register' && (
        <VendorRegistration onRegisterSuccess={handleVendorRegister} />
      )}

      <BookingModal
        vendor={selectedVendorForBooking}
        visible={!!selectedVendorForBooking}
        onClose={() => setSelectedVendorForBooking(null)}
      />

      <View style={styles.tabBar}>
        <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('map')}>
          <Ionicons
            name={activeTab === 'map' ? 'map' : 'map-outline'}
            size={24}
            color={activeTab === 'map' ? '#FF6347' : '#888'}
          />
          <Text style={[styles.tabLabel, activeTab === 'map' && styles.activeTabLabel]}>Food Map</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('register')}>
          <Ionicons
            name={activeTab === 'register' ? 'restaurant' : 'restaurant-outline'}
            size={24}
            color={activeTab === 'register' ? '#FF6347' : '#888'}
          />
          <Text style={[styles.tabLabel, activeTab === 'register' && styles.activeTabLabel]}>Add Vendor</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  mapContainer: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  loadingText: { marginTop: 10, color: '#333', fontWeight: '600' },
  floatingHeader: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
  },
  searchBarContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 25,
    paddingHorizontal: 15,
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 5,
    height: 50,
  },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, fontSize: 15 },
  categoriesContainer: { marginTop: 12, flexDirection: 'row' },
  categoryPill: {
    backgroundColor: '#fff',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 2,
    height: 36,
  },
  activeCategoryPill: { backgroundColor: '#FF6347' },
  categoryText: { color: '#333', fontWeight: '600' },
  activeCategoryText: { color: '#fff' },
  bottomScrollView: {
    position: 'absolute',
    bottom: 70,
    left: 0,
    right: 0,
    paddingVertical: 10,
  },
  bottomScrollContent: { paddingHorizontal: 10, gap: 20 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 15,
    height: 125,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 5,
  },
  cardClickableArea: { flexDirection: 'row', height: '100%' },
  cardImage: { width: 100, height: '100%' },
  cardContent: { flex: 1, padding: 10, justifyContent: 'space-between' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 15, fontWeight: 'bold', color: '#333', flex: 1 },
  townBadge: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FF6347',
    backgroundColor: '#FFF0ED',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 4,
  },
  ratingContainer: { flexDirection: 'row', alignItems: 'center' },
  ratingText: { fontSize: 12, color: '#666', marginLeft: 4 },
  cardDescription: { fontSize: 11, color: '#777' },
  actionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 },
  orderBadge: { fontSize: 11, fontWeight: 'bold', color: '#FF6347' },
  deleteIconButton: { padding: 4 },
  tabBar: {
    height: 60,
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    backgroundColor: '#fff',
  },
  tabItem: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  tabLabel: { fontSize: 11, color: '#888', marginTop: 2 },
  activeTabLabel: { color: '#FF6347', fontWeight: 'bold' },
});
