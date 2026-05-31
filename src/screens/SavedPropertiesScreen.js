import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, SafeAreaView, ActivityIndicator, TouchableOpacity, RefreshControl } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Heart, Home, ArrowRight } from 'lucide-react-native';
import { getJson, formatPrice } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import Toast from 'react-native-toast-message';
import { useTheme } from '../context/ThemeContext';

const GOLD = '#d4af37';

export default function SavedPropertiesScreen() {
  const navigation = useNavigation();
  const { token, isAuthenticated } = useAuth();
  const { colors } = useTheme();
  const GOLD = colors?.gold || '#d4af37';

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchSaved = async () => {
    if (!isAuthenticated) return;
    try {
      const data = await getJson('/properties/saved', token);
      setProperties(data);
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: 'Fetch Error',
        text2: 'Failed to load your wishlist'
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchSaved();
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', fetchSaved);
    return unsubscribe;
  }, [navigation, token]);

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors?.bg }]}>
        <ActivityIndicator color={GOLD} size="large" />
      </View>
    );
  }

  if (properties.length === 0) {
    return (
      <View style={[styles.center, { backgroundColor: colors?.bg }]}>
        <View style={[styles.emptyIcon, { backgroundColor: colors?.card }]}>
          <Home size={40} color="#475569" />
        </View>
        <Text style={[styles.emptyTitle, { color: colors?.text }]}>No saved properties</Text>
        <Text style={[styles.emptyDesc, { color: colors?.muted }]}>Start browsing and tap the heart icon to save listings here.</Text>
        <TouchableOpacity 
          style={[styles.btn, { backgroundColor: colors?.primary, borderColor: GOLD }]} 
          onPress={() => navigation.navigate('SearchTab')}
        >
          <Text style={styles.btnText}>Browse Now</Text>
          <ArrowRight size={16} color="#fff" />
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors?.bg }]}>
      <View style={styles.header}>
        <Heart size={20} color={GOLD} fill={GOLD} />
        <Text style={[styles.title, { color: colors?.text }]}>My Wishlist</Text>
      </View>
      <FlatList
        data={properties}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16 }}
        removeClippedSubviews={true}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={GOLD} />
        }
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={[styles.card, { backgroundColor: colors?.card, borderColor: colors?.border }]}
            onPress={() => navigation.navigate('PropertyDetails', { propertyId: item.id })}
          >
            <Text style={[styles.cardTitle, { color: colors?.text }]}>{item.title}</Text>
            <Text style={[styles.cardPrice, { color: GOLD }]}>{formatPrice(item.price)}</Text>
            <Text style={[styles.cardLoc, { color: colors?.muted }]}>{item.location}, {item.city}</Text>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  center: { flex: 1, backgroundColor: '#ffffff', justifyContent: 'center', alignItems: 'center', padding: 40 },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, gap: 10 },
  title: { color: '#fff', fontSize: 24, fontWeight: '800' },
  emptyIcon: { width: 80, height: 80, backgroundColor: '#ffffff', borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  emptyTitle: { color: '#fff', fontSize: 18, fontWeight: '700', marginBottom: 8 },
  emptyDesc: { color: '#475569', textAlign: 'center', fontSize: 14, lineHeight: 20, marginBottom: 24 },
  btn: { backgroundColor: GOLD, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12, gap: 8, borderWidth: 1, borderColor: GOLD },
  btnText: { color: '#fff', fontWeight: '700' },
  card: { backgroundColor: '#ffffff', padding: 16, borderRadius: 16, marginBottom: 12, borderWidth: 1, borderColor: '#e2e8f0' },
  cardTitle: { color: '#fff', fontSize: 16, fontWeight: '700' },
  cardPrice: { color: GOLD, fontSize: 15, fontWeight: '800', marginTop: 4 },
  cardLoc: { color: '#475569', fontSize: 12, marginTop: 4 }
});