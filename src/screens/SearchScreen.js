import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, TextInput, RefreshControl, StyleSheet, ActivityIndicator, FlatList } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Search, MapPin, Bed, Bath, Square, SlidersHorizontal, X, Filter } from 'lucide-react-native';
import { getJson, formatPrice } from '../lib/api';
import Toast from 'react-native-toast-message';
import { useTheme } from '../context/ThemeContext';

const GOLD = '#d4af37';

const PropertyCard = ({ property, onPress }) => {
  const { colors } = useTheme();
  const GOLD = colors?.gold || '#d4af37';

  const imageUrl = property.images?.[0]?.url || property.image || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80';
  return (
    <TouchableOpacity onPress={onPress} style={[styles.card, { backgroundColor: colors?.card, borderColor: colors?.border }]}>
      <Image source={{ uri: imageUrl }} style={styles.cardImage} resizeMode="cover" />
      <View style={[styles.typeBadge, { backgroundColor: GOLD, borderColor: GOLD }, property.type === 'rent' && { backgroundColor: '#f59e0b' }]}>
        <Text style={[styles.typeText, { color: '#030712' }]}>For {property.type === 'sale' ? 'Sale' : 'Rent'}</Text>
      </View>
      <View style={styles.cardContent}>
        <Text style={[styles.cardPrice, { color: GOLD }]}>{formatPrice(property.price)}</Text>
        <Text style={[styles.cardTitle, { color: colors?.text || '#0f172a' }]} numberOfLines={1}>{property.title}</Text>
        <View style={styles.cardLocation}>
          <MapPin size={12} color="#475569" />
          <Text style={[styles.cardLocationText, { color: colors?.muted || '#475569' }]}>{property.location}, {property.city}</Text>
        </View>
        <View style={styles.cardSpecs}>
          <View style={styles.specItem}><Bed size={14} color={GOLD} /><Text style={styles.specText}>{property.beds}</Text></View>
          <View style={styles.specItem}><Bath size={14} color={GOLD} /><Text style={styles.specText}>{property.baths}</Text></View>
          <View style={styles.specItem}><Square size={14} color={GOLD} /><Text style={styles.specText}>{property.size || 'N/A'}</Text></View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default function SearchScreen() {
  const navigation = useNavigation();
  const { colors } = useTheme();
  const GOLD = colors?.gold || '#d4af37';
  const BG = colors?.bg || '#ffffff';
  const CARD = colors?.card || '#ffffff';

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [filters, setFilters] = useState({ city: 'All Cities', type: 'all', category: 'All Categories' });
  const [showFilters, setShowFilters] = useState(false);

  const cities = ['All Cities', 'Lahore', 'Islamabad', 'Karachi', 'Rawalpindi', 'Gujranwala'];
  const categories = ['All Categories', 'House', 'Flat', 'Plot', 'Commercial'];
  const types = ['all', 'sale', 'rent'];

  const loadProperties = async (reset = false) => {
    if (loading && !reset) return;
    try {
      setLoading(true);
      const currentPage = reset ? 1 : page;
      const params = new URLSearchParams();
      if (filters.city !== 'All Cities') params.append('city', filters.city);
      if (filters.type !== 'all') params.append('type', filters.type);
      if (filters.category !== 'All Categories') params.append('category', filters.category);
      if (query) params.append('q', query);
      params.append('page', String(currentPage));
      params.append('limit', '10');
      
      const response = await getJson(`/properties?${params.toString()}`);
      const newItems = Array.isArray(response) ? response : [];
      
      setProperties(prev => reset ? newItems : [...prev, ...newItems]);
      setHasMore(newItems.length === 10);
      setPage(currentPage + 1);
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: 'Search Error',
        text2: err.message || 'Unable to fetch properties'
      });
    } finally {
      setLoading(false);
    }
  };

  // Search Debouncing (500ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      loadProperties(true);
    }, 500);
    return () => clearTimeout(timer);
  }, [query, filters]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadProperties(true);
    setRefreshing(false);
  }, [filters, query, page]);

  const FilterChip = ({ label, active, onPress }) => (
    <TouchableOpacity onPress={onPress} style={[styles.chip, { backgroundColor: colors?.card, borderColor: colors?.border }, active && { backgroundColor: colors?.gold || '#d4af37', borderColor: GOLD }]}>
      <Text style={[styles.chipText, { color: colors?.muted || '#475569' }, active && { color: '#fff' }]}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: BG }]}>
      <View style={styles.header}>
        <View style={[styles.searchBar, { backgroundColor: CARD, borderColor: colors?.border }]}>
          <Search size={18} color="#475569" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search city, area, property..."
            placeholderTextColor="#475569"
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={loadProperties}
          />
          {query !== '' && (
            <TouchableOpacity onPress={() => { setQuery(''); loadProperties(); }}>
              <X size={16} color="#475569" />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity style={[styles.filterBtn, { backgroundColor: CARD, borderColor: colors?.border }]} onPress={() => setShowFilters(!showFilters)}>
          <SlidersHorizontal size={20} color={GOLD} />
        </TouchableOpacity>
      </View>

      {showFilters && (
        <View style={[styles.filtersPanel, { borderBottomColor: colors?.border }]}>
          <Text style={[styles.filterLabel, { color: colors?.muted }]}>City</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
            {cities.map(c => <FilterChip key={c} label={c} active={filters.city === c} onPress={() => setFilters(f => ({ ...f, city: c }))} />)}
          </ScrollView>
          <Text style={[styles.filterLabel, { color: colors?.muted }]}>Type</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
            {types.map(t => <FilterChip key={t} label={t === 'all' ? 'All Types' : t.charAt(0).toUpperCase() + t.slice(1)} active={filters.type === t} onPress={() => setFilters(f => ({ ...f, type: t }))} />)}
          </ScrollView>
          <Text style={[styles.filterLabel, { color: colors?.muted }]}>Category</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
            {categories.map(c => <FilterChip key={c} label={c} active={filters.category === c} onPress={() => setFilters(f => ({ ...f, category: c }))} />)}
          </ScrollView>
        </View>
      )}

      <View style={[styles.resultsHeader, { borderBottomColor: colors?.border }]}>
        <Text style={[styles.resultsCount, { color: colors?.muted }]}><Text style={{ color: GOLD }}>{properties.length}</Text> Properties found</Text>
      </View>

      <FlatList
        data={properties}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        onEndReached={() => hasMore && loadProperties()}
        onEndReachedThreshold={0.5}
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        initialNumToRender={5}
        windowSize={5}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={GOLD} />}
        ListEmptyComponent={
          loading ? (
            <View style={{ gap: 12 }}>
              {[1, 2, 3].map(i => <View key={i} style={[styles.card, { height: 260, backgroundColor: CARD, borderColor: colors?.border }]} />)}
            </View>
          ) : (
            <View style={styles.empty}>
              <Filter size={40} color="#334155" />
              <Text style={[styles.emptyTitle, { color: colors?.muted }]}>No properties found</Text>
              <Text style={[styles.emptyDesc, { color: colors?.muted }]}>Try adjusting your filters</Text>
            </View>
          )
        }
        renderItem={({ item }) => (
          <PropertyCard
            property={item}
            onPress={() => navigation.navigate('PropertyDetails', { propertyId: item.id })}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 12, paddingTop: 8, gap: 8 },
  searchBar: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#ffffff', borderRadius: 12, paddingHorizontal: 12, borderWidth: 1, borderColor: '#e2e8f0', height: 44 },
  searchInput: { flex: 1, color: '#0f172a', fontSize: 14, marginLeft: 8 },
  filterBtn: { width: 44, height: 44, backgroundColor: '#ffffff', borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0', alignItems: 'center', justifyContent: 'center' },
  filtersPanel: { padding: 12, paddingTop: 0, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  filterLabel: { color: '#475569', fontSize: 12, fontWeight: '700', marginTop: 8, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 },
  chipRow: { flexDirection: 'row' },
  chip: { backgroundColor: '#ffffff', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6, marginRight: 8, borderWidth: 1, borderColor: '#e2e8f0' },
  chipActive: { backgroundColor: GOLD, borderColor: GOLD },
  chipText: { color: '#475569', fontSize: 12, fontWeight: '600' },
  chipTextActive: { color: '#fff' },
  resultsHeader: { paddingHorizontal: 16, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  resultsCount: { color: '#475569', fontSize: 14, fontWeight: '600' },
  results: { flex: 1 },
  card: { backgroundColor: '#ffffff', borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: '#e2e8f0' },
  cardImage: { width: '100%', height: 180 },
  typeBadge: { position: 'absolute', top: 12, left: 12, backgroundColor: GOLD, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, borderWidth: 1, borderColor: GOLD },
  typeText: { color: '#fff', fontSize: 10, fontWeight: '800', textTransform: 'uppercase' },
  cardContent: { padding: 14 },
  cardPrice: { color: GOLD, fontSize: 17, fontWeight: '800', marginBottom: 4 },
  cardTitle: { color: '#fff', fontSize: 15, fontWeight: '700', marginBottom: 4 },
  cardLocation: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 10 },
  cardLocationText: { color: '#475569', fontSize: 12 },
  cardSpecs: { flexDirection: 'row', gap: 16 },
  specItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  specText: { color: '#475569', fontSize: 12, fontWeight: '500' },
  empty: { alignItems: 'center', paddingVertical: 80 },
  emptyTitle: { color: '#475569', fontSize: 16, fontWeight: '700', marginTop: 12 },
  emptyDesc: { color: '#475569', fontSize: 13, marginTop: 4 },
});
