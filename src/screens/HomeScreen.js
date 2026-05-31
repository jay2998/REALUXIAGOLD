import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, RefreshControl, StyleSheet, Dimensions, FlatList } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Search, MapPin, Bed, Bath, Square, ChevronRight, Shield, Award, Users, Home, Crown, Building2, LayoutGrid } from 'lucide-react-native';
import { getJson, formatPrice } from '../lib/api';
import { useTheme } from '../context/ThemeContext';

const { width } = Dimensions.get('window');

const citiesData = [
  {
    name: 'Lahore',
    societies: ['DHA', 'Bahria Town', 'Gulberg', 'Model Town', 'Johar Town'],
    image: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80',
    count: 120,
  },
  {
    name: 'Islamabad',
    societies: ['DHA', 'Bahria Town', 'G-11', 'F-10', 'E-11'],
    image: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&q=80',
    count: 85,
  },
  {
    name: 'Karachi',
    societies: ['DHA', 'Clifton', 'Gulshan', 'North Nazimabad', 'Malir'],
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80',
    count: 95,
  },
  {
    name: 'Rawalpindi',
    societies: ['Bahria Town', 'DHA', 'Gulrez', 'Westridge', 'Airport Society'],
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80',
    count: 60,
  },
];

const categories = [
  { name: 'House', icon: Home, value: 'HOUSE' },
  { name: 'Flat', icon: Building2, value: 'FLAT' },
  { name: 'Plot', icon: MapPin, value: 'PLOT' },
  { name: 'Commercial', icon: Building2, value: 'COMMERCIAL' },
  { name: 'Room', icon: Users, value: 'ROOM' },
];

const PropertyCard = ({ property, onPress }) => {
  const { colors } = useTheme();
  const GOLD = colors?.gold || '#d4af37';
  const CARD = colors?.card || '#ffffff';
  const BORDER = colors?.border || 'rgba(212,175,55,0.18)';
  const TEXT = colors?.text || '#fff';

  const imageUrl = property.images?.[0]?.url || property.image || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80';

  return (
    <TouchableOpacity onPress={onPress} style={[styles.card, { backgroundColor: CARD, borderColor: BORDER }]}>
      <Image source={{ uri: imageUrl }} style={styles.cardImage} resizeMode="cover" />
      <View style={[styles.typeBadge, { backgroundColor: GOLD, borderColor: GOLD }]}>
        <Text style={[styles.typeText, { color: '#030712' }]}>For {property.type === 'sale' ? 'Sale' : 'Rent'}</Text>
      </View>
      <View style={styles.cardContent}>
        <Text style={[styles.cardPrice, { color: GOLD }]}>{formatPrice(property.price)}</Text>
        <Text style={[styles.cardTitle, { color: TEXT }]} numberOfLines={1}>{property.title}</Text>
        <View style={styles.cardLocation}>
          <MapPin size={12} color="#475569" />
          <Text style={[styles.cardLocationText, { color: colors?.muted || '#475569' }]}>{property.location}, {property.city}</Text>
        </View>
        <View style={styles.cardSpecs}>
          <View style={styles.specItem}>
            <Bed size={14} color={GOLD} />
            <Text style={styles.specText}>{property.beds}</Text>
          </View>
          <View style={styles.specItem}>
            <Bath size={14} color={GOLD} />
            <Text style={styles.specText}>{property.baths}</Text>
          </View>
          <View style={styles.specItem}>
            <Square size={14} color={GOLD} />
            <Text style={styles.specText}>{property.size || 'N/A'}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const SkeletonCard = () => {
  const { colors } = useTheme();
  const CARD = colors?.card || '#ffffff';
  return (
  <View style={[styles.card, { backgroundColor: CARD }]}>
    <View style={[styles.cardImage, { backgroundColor: 'rgba(255,255,255,0.06)' }]} />
    <View style={{ padding: 12 }}>
      <View style={{ height: 18, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 4, width: '60%', marginBottom: 8 }} />
      <View style={{ height: 14, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 4, width: '80%', marginBottom: 8 }} />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ height: 14, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 4, width: 50 }} />
        <View style={{ height: 14, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 4, width: 50 }} />
        <View style={{ height: 14, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 4, width: 50 }} />
      </View>
    </View>
  </View>
  );
};

const CityCard = ({ city, onPress }) => {
  const { colors } = useTheme();
  const GOLD = colors?.gold || '#d4af37';
  return (
  <TouchableOpacity onPress={onPress} style={styles.cityCard}>
    <Image source={{ uri: city.image }} style={styles.cityImage} resizeMode="cover" />
    <View style={styles.cityOverlay} />
    <View style={styles.cityContent}>
      <Text style={styles.cityName}>{city.name}</Text>
      <Text style={[styles.cityCount, { color: GOLD }]}>{city.count}+ Properties</Text>
      <View style={styles.societiesRow}>
        {city.societies.slice(0, 3).map((s, i) => (
          <View key={i} style={styles.societyChip}>
            <Text style={styles.societyText}>{s}</Text>
          </View>
        ))}
      </View>
    </View>
  </TouchableOpacity>
  );
};

const Logo = () => {
  const { colors } = useTheme();
  const GOLD = colors?.gold || '#d4af37';
  return (
  <View style={styles.logoContainer}>
    <View style={[styles.logoIcon, { backgroundColor: GOLD, borderColor: GOLD, shadowColor: GOLD }]}>
      <Crown size={28} color="#ffffff" />
    </View>
    <View style={styles.logoTextContainer}>
      <Text style={styles.logoText}>REALUXIA</Text>
      <Text style={styles.logoGold}>GOLD</Text>
    </View>
  </View>
  );
};

export default function HomeScreen() {
  const navigation = useNavigation();
  const { colors } = useTheme();
  const GOLD = colors?.gold || '#d4af37';
  const TEXT = colors?.text || '#0f172a';
  const MUTED = colors?.muted || '#64748b';
  const BG = colors?.bg || '#ffffff';

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadProperties = async () => {
    try {
      const response = await getJson('/properties?limit=6');
      setProperties(Array.isArray(response) ? response.slice(0, 6) : []);
    } catch {
      setProperties([]);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadProperties();
    setRefreshing(false);
  }, []);

  useEffect(() => {
    loadProperties();
  }, []);

  return (
    <ScrollView style={[styles.container, { backgroundColor: BG }]} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={GOLD} />}>
      {/* Hero Section */}
      <View style={styles.hero}>
        <View style={styles.heroOverlay} />
        <Image
          source={{ uri: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80' }}
          style={styles.heroImage}
          resizeMode="cover"
        />
        <View style={styles.heroContent}>
          <Logo />
          <Text style={[styles.heroTag, { color: GOLD }]}>Premium Real Estate in Pakistan</Text>
          <Text style={styles.heroTitle}>Find Your Dream Home</Text>
          <Text style={styles.heroSubtitle}>Discover exclusive listings in Lahore, Islamabad, Karachi and beyond</Text>
          
          <TouchableOpacity 
            style={styles.searchButton}
            onPress={() => navigation.navigate('SearchTab')}
          >
            <Search size={18} color="#030712" />
            <Text style={styles.searchButtonText}>Search Properties</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Browse by Category */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={[styles.sectionTag, { color: GOLD }]}>CATEGORIES</Text>
            <Text style={[styles.sectionTitle, { color: TEXT }]}>Browse by Type</Text>
          </View>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -4 }}>
          {categories.map((cat, i) => (
            <TouchableOpacity 
              key={i} 
              style={styles.categoryCard}
              onPress={() => navigation.navigate('SearchTab', { category: cat.value })}
            >
              <View style={[styles.categoryIcon, { backgroundColor: colors?.card, borderColor: colors?.border }]}>
                <cat.icon size={24} color={GOLD} />
              </View>
              <Text style={styles.categoryName}>{cat.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Stats Section */}
      <View style={styles.statsSection}>
        {[
          { label: 'Listings', val: '1.2K+' },
          { label: 'Cities', val: '15+' },
          { label: 'Agents', val: '250+' }
        ].map((stat, i) => (
          <View key={i} style={[i === 1 && { borderLeftWidth: 1, borderRightWidth: 1, borderColor: '#e2e8f0' }, { paddingHorizontal: 24, alignItems: 'center' }]}>
            <Text style={styles.statValue}>{stat.val}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </View>
        ))}
      </View>

      {/* Trust Badges */}
      <View style={styles.badgeRow}>
        <View style={styles.badge}>
          <Shield size={24} color={GOLD} />
          <Text style={[styles.badgeTitle, { color: TEXT }]}>Verified</Text>
          <Text style={[styles.badgeDesc, { color: MUTED }]}>Trusted listings</Text>
        </View>
        <View style={styles.badge}>
          <Award size={24} color={GOLD} />
          <Text style={[styles.badgeTitle, { color: TEXT }]}>Premium</Text>
          <Text style={[styles.badgeDesc, { color: MUTED }]}>Elite locations</Text>
        </View>
        <View style={styles.badge}>
          <Users size={24} color={GOLD} />
          <Text style={[styles.badgeTitle, { color: TEXT }]}>Support</Text>
          <Text style={[styles.badgeDesc, { color: MUTED }]}>24/7 assistance</Text>
        </View>
      </View>

      {/* Cities Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={[styles.sectionTag, { color: GOLD }]}>EXPLORE CITIES</Text>
            <Text style={[styles.sectionTitle, { color: TEXT }]}>Popular Locations</Text>
          </View>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -4 }}>
          {citiesData.map((city) => (
            <View key={city.name} style={{ width: 260, marginHorizontal: 4 }}>
              <CityCard
                city={city}
                onPress={() => navigation.navigate('SearchTab', { city: city.name })}
              />
            </View>
          ))}
        </ScrollView>
      </View>

      {/* Featured Properties */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={[styles.sectionTag, { color: GOLD }]}>FEATURED</Text>
            <Text style={[styles.sectionTitle, { color: TEXT }]}>Latest Listings</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('SearchTab')}>
            <Text style={[styles.seeAll, { color: GOLD }]}>See All <ChevronRight size={14} color={GOLD} /></Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={{ gap: 12 }}>
            <SkeletonCard />
            <SkeletonCard />
          </View>
        ) : properties.length === 0 ? (
          <View style={styles.emptyState}>
            <Home size={40} color="#334155" />
            <Text style={styles.emptyTitle}>No Properties Yet</Text>
            <Text style={styles.emptyDesc}>Properties will appear here once agents add them.</Text>
          </View>
        ) : (
          <FlatList
            data={properties}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id}
            removeClippedSubviews={true}
            initialNumToRender={3}
            maxToRenderPerBatch={5}
            renderItem={({ item }) => (
              <View style={{ width: width * 0.85, marginRight: 16 }}>
                <PropertyCard
                  property={item}
                  onPress={() => navigation.navigate('PropertyDetails', { propertyId: item.id })}
                />
              </View>
            )}
          />
        )}
      </View>

      <TouchableOpacity 
        style={styles.browseNowCTA}
        onPress={() => navigation.navigate('SearchTab')}
      >
        <Text style={styles.browseNowText}>Browse All Listings Now</Text>
        <ChevronRight size={18} color="#030712" />
      </TouchableOpacity>

      {/* CTA */}
      <View style={styles.ctaSection}>
        <Image
          source={{ uri: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80' }}
          style={styles.ctaImage}
          resizeMode="cover"
        />
        <View style={styles.ctaOverlay} />
        <View style={styles.ctaContent}>
          <Building2 size={32} color={GOLD} style={styles.ctaIcon} />
          <Text style={styles.ctaTitle}>Are you a Real Estate Agent?</Text>
          <Text style={styles.ctaDesc}>Join Pakistan's fastest growing property network and showcase your listings to thousands of buyers.</Text>
          <TouchableOpacity style={styles.ctaButton} onPress={() => navigation.navigate('Register')}>
            <Text style={styles.ctaButtonText}>Become an Agent</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  
  // Logo
  logoContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  logoIcon: { 
    width: 48, 
    height: 48, 
    borderRadius: 14, 
    alignItems: 'center', 
    justifyContent: 'center',
    borderWidth: 2,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  logoTextContainer: { marginLeft: 10 },
  logoText: { color: '#ffffff', fontSize: 20, fontWeight: '800', letterSpacing: 1 },
  logoGold: { color: '#d4af37', fontSize: 20, fontWeight: '800', letterSpacing: 2 },

  // Hero
  hero: { height: 480, position: 'relative' },
  heroImage: { ...StyleSheet.absoluteFillObject },
  heroOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(11,15,26,0.7)', zIndex: 1 },
  heroContent: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', padding: 24, paddingBottom: 40, zIndex: 2 },
  heroTag: { color: '#d4af37', fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 2, marginBottom: 8 },
  heroTitle: { color: '#ffffff', fontSize: 34, fontWeight: '800', textAlign: 'center', marginBottom: 8 },
  heroSubtitle: { color: '#e2e8f0', fontSize: 15, textAlign: 'center', marginBottom: 28, lineHeight: 22, paddingHorizontal: 20 },
  searchButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#d4af37', paddingHorizontal: 32, paddingVertical: 14, borderRadius: 12, shadowColor: '#d4af37', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6 },
  searchButtonText: { color: '#030712', fontSize: 15, fontWeight: '700' },
  
  // Badges
  badgeRow: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 24, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  badge: { alignItems: 'center', gap: 4 },
  badgeTitle: { color: '#0f172a', fontSize: 14, fontWeight: '700', marginTop: 4 },
  badgeDesc: { color: '#64748b', fontSize: 11 },
  
  // City cards
  cityCard: { height: 180, borderRadius: 20, overflow: 'hidden', position: 'relative' },
  cityImage: { ...StyleSheet.absoluteFillObject },
  cityOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)' },
  cityContent: { flex: 1, justifyContent: 'flex-end', padding: 16 },
  cityName: { color: '#ffffff', fontSize: 20, fontWeight: '800' },
  cityCount: { color: '#d4af37', fontSize: 12, fontWeight: '700', marginTop: 2 },
  societiesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  societyChip: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  societyText: { color: '#ffffff', fontSize: 10, fontWeight: '600' },
  
  // Section
  section: { padding: 16, paddingTop: 24 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 16 },
  sectionTag: { color: '#d4af37', fontSize: 11, fontWeight: '800', letterSpacing: 2 },
  sectionTitle: { color: '#0f172a', fontSize: 22, fontWeight: '800', marginTop: 4 },
  seeAll: { color: '#d4af37', fontSize: 13, fontWeight: '600' },
  
  // Property cards
  card: { backgroundColor: '#ffffff', borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: '#e2e8f0' },
  cardImage: { width: '100%', height: 180 },
  typeBadge: { position: 'absolute', top: 12, left: 12, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, borderWidth: 1 },
  typeText: { color: '#030712', fontSize: 10, fontWeight: '800', textTransform: 'uppercase' },
  cardContent: { padding: 14 },
  cardPrice: { color: '#d4af37', fontSize: 17, fontWeight: '800', marginBottom: 4 },
  cardTitle: { color: '#0f172a', fontSize: 15, fontWeight: '700', marginBottom: 4 },
  cardLocation: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 10 },
  cardLocationText: { color: '#64748b', fontSize: 12 },
  cardSpecs: { flexDirection: 'row', gap: 16 },
  specItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  specText: { color: '#64748b', fontSize: 12, fontWeight: '500' },
  emptyState: { alignItems: 'center', paddingVertical: 40 },
  emptyTitle: { color: '#64748b', fontSize: 16, fontWeight: '700', marginTop: 12 },
  emptyDesc: { color: '#64748b', fontSize: 13, marginTop: 4, textAlign: 'center', paddingHorizontal: 40 },
  
  // CTA
  ctaSection: { margin: 16, borderRadius: 20, overflow: 'hidden', height: 280, position: 'relative' },
  ctaImage: { ...StyleSheet.absoluteFillObject },
  ctaOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(15,23,42,0.8)' },
  ctaContent: { flex: 1, justifyContent: 'flex-end', padding: 24 },
  ctaTitle: { color: '#ffffff', fontSize: 22, fontWeight: '800', marginBottom: 8 },
  ctaDesc: { color: '#cbd5e1', fontSize: 14, marginBottom: 20, lineHeight: 20 },
  ctaButton: { backgroundColor: '#d4af37', paddingHorizontal: 24, paddingVertical: 14, borderRadius: 12, alignSelf: 'flex-start', borderWidth: 1, borderColor: '#d4af37', shadowColor: '#d4af37', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6 },
  ctaButtonText: { color: '#030712', fontSize: 14, fontWeight: '800' },
  // CTA icon
  ctaIcon: { marginBottom: 8 },
  
  // Category
  categoryCard: { alignItems: 'center', marginHorizontal: 6, width: 80 },
  categoryIcon: { width: 60, height: 60, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  categoryName: { color: '#0f172a', fontSize: 12, fontWeight: '600', marginTop: 8 },
  
  // Stats
  statsSection: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 24, borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#e2e8f0', marginHorizontal: 16 },
  statValue: { color: '#d4af37', fontSize: 24, fontWeight: '800' },
  statLabel: { color: '#64748b', fontSize: 12, fontWeight: '500', marginTop: 4 },
  
  // Browse CTA
  browseNowCTA: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#d4af37', marginHorizontal: 16, marginTop: 8, marginBottom: 16, paddingVertical: 16, borderRadius: 14, shadowColor: '#d4af37', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6 },
  browseNowText: { color: '#030712', fontSize: 16, fontWeight: '800' },
});
