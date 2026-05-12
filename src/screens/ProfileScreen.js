import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, RefreshControl, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { User, Mail, Phone, MapPin, LogOut, Home, Heart, ShieldCheck, Trash2, Crown } from 'lucide-react-native';
import { getJson, deleteJson, formatPrice } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import Toast from 'react-native-toast-message';

const GOLD = '#d4af37';
const ROYAL_BLUE = '#1e3a8a';

const PropertyCard = ({ property, onPress, onDelete }) => {
  const imageUrl = property.images?.[0]?.url || property.image || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80';
  return (
    <TouchableOpacity onPress={onPress} style={styles.card} activeOpacity={0.9}>
      <Image source={{ uri: imageUrl }} style={styles.cardImage} resizeMode="cover" />
      <View style={[styles.typeBadge, property.type === 'rent' && { backgroundColor: '#f59e0b' }]}>
        <Text style={styles.typeText}>For {property.type === 'sale' ? 'Sale' : 'Rent'}</Text>
      </View>
      {onDelete && (
        <TouchableOpacity onPress={(e) => { e.stopPropagation(); onDelete(); }} style={styles.deleteBtn}>
          <Trash2 size={16} color="#f87171" />
        </TouchableOpacity>
      )}
      <View style={styles.cardContent}>
        <Text style={styles.cardPrice}>{formatPrice(property.price)}</Text>
        <Text style={styles.cardTitle} numberOfLines={1}>{property.title}</Text>
        <View style={styles.cardLocation}>
          <MapPin size={12} color="#94a3b8" />
          <Text style={styles.cardLocationText}>{property.location}, {property.city}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const getInitials = (name) => {
  if (!name) return 'U';
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
};

export default function ProfileScreen() {
  const navigation = useNavigation();
  const { user, token, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState('listings');
  const [myListings, setMyListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const listings = await getJson('/properties/mine', token);
      setMyListings(Array.isArray(listings) ? listings : []);
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: 'Load Error',
        text2: 'Failed to sync your profile data'
      });
      setMyListings([]);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, []);

  useEffect(() => {
    if (token) loadData();
  }, [token]);

  const handleDelete = (propertyId) => {
    Alert.alert('Delete Property', 'Are you sure you want to delete this property?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteJson(`/properties/${propertyId}`, token);
            Toast.show({ type: 'success', text1: 'Listing Removed' });
            setMyListings(prev => prev.filter(p => p.id !== propertyId));
          } catch (err) {
            Toast.show({
              type: 'error',
              text1: 'Delete Failed',
              text2: err.message
            });
          }
        }
      }
    ]);
  };

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: signOut }
    ]);
  };

  const isAgent = user?.role === 'agent';

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={GOLD} />}
    >
      {/* Profile Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Crown size={28} color={GOLD} />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 }}>
          <Text style={styles.name}>{user?.name || 'Realuxia Member'}</Text>
          {isAgent && <ShieldCheck size={16} color={GOLD} />}
        </View>
        <View style={[styles.roleBadge, isAgent ? { backgroundColor: ROYAL_BLUE, borderColor: GOLD, borderWidth: 1 } : { backgroundColor: '#334155' }]}>
          <Text style={styles.roleText}>{isAgent ? 'Verified Agent' : 'Member'}</Text>
        </View>

        <View style={styles.infoRow}>
          <Mail size={14} color="#64748b" />
          <Text style={styles.infoText}>{user?.email || 'No email'}</Text>
        </View>
        {user?.phone && (
          <View style={styles.infoRow}>
            <Phone size={14} color="#64748b" />
            <Text style={styles.infoText}>{user.phone}</Text>
          </View>
        )}
        {user?.city && (
          <View style={styles.infoRow}>
            <MapPin size={14} color="#64748b" />
            <Text style={styles.infoText}>{user.city}, Pakistan</Text>
          </View>
        )}
      </View>

      {/* Tabs */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'listings' && styles.tabActive]}
          onPress={() => setActiveTab('listings')}
        >
          <Text style={[styles.tabText, activeTab === 'listings' && styles.tabTextActive]}>
            {isAgent ? 'My Listings' : 'Recent Views'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'favorites' && styles.tabActive]}
          onPress={() => setActiveTab('favorites')}
        >
          <Text style={[styles.tabText, activeTab === 'favorites' && styles.tabTextActive]}>Saved</Text>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      <View style={styles.tabContent}>
        {activeTab === 'listings' && (
          loading ? (
            <View style={{ gap: 12 }}>
              {[1, 2].map(i => (
                <View key={i} style={[styles.card, { backgroundColor: '#0f172a' }]}>
                  <View style={[styles.cardImage, { backgroundColor: '#1e293b' }]} />
                </View>
              ))}
            </View>
          ) : myListings.length === 0 ? (
            <View style={styles.empty}>
              <Home size={40} color="#334155" />
              <Text style={styles.emptyTitle}>
                {isAgent ? 'No Listings Yet' : 'No Recent Views'}
              </Text>
              <Text style={styles.emptyDesc}>
                {isAgent ? 'Post your first property to see it here.' : 'Start browsing properties to see them here.'}
              </Text>
              {isAgent && (
                <TouchableOpacity style={styles.ctaBtn} onPress={() => navigation.navigate('PostTab')}>
                  <Text style={styles.ctaBtnText}>Post Property</Text>
                </TouchableOpacity>
              )}
            </View>
          ) : (
            <View style={{ gap: 12 }}>
              {myListings.map(p => (
                <PropertyCard
                  key={p.id}
                  property={p}
                  onPress={() => navigation.navigate('PropertyDetails', { propertyId: p.id })}
                  onDelete={() => handleDelete(p.id)}
                />
              ))}
            </View>
          )
        )}

        {activeTab === 'favorites' && (
          <View style={styles.empty}>
            <Heart size={40} color="#334155" />
            <Text style={styles.emptyTitle}>No Saved Properties</Text>
            <Text style={styles.emptyDesc}>Properties you save will appear here.</Text>
            <TouchableOpacity style={styles.ctaBtn} onPress={() => navigation.navigate('SearchTab')}>
              <Text style={styles.ctaBtnText}>Browse Properties</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Logout */}
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <LogOut size={18} color="#f87171" />
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#030712' },
  profileCard: { backgroundColor: '#0f172a', margin: 16, padding: 20, borderRadius: 20, alignItems: 'center', borderWidth: 1, borderColor: '#1e293b' },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: ROYAL_BLUE, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: GOLD },
  avatarText: { color: '#fff', fontSize: 28, fontWeight: '800' },
  name: { color: '#fff', fontSize: 20, fontWeight: '700' },
  roleBadge: { marginTop: 6, paddingHorizontal: 14, paddingVertical: 4, borderRadius: 20 },
  roleText: { color: '#fff', fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
  infoText: { color: '#94a3b8', fontSize: 13 },
  tabBar: { flexDirection: 'row', marginHorizontal: 16, marginBottom: 12, backgroundColor: '#0f172a', borderRadius: 12, padding: 4 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  tabActive: { backgroundColor: ROYAL_BLUE, borderWidth: 1, borderColor: GOLD },
  tabText: { color: '#64748b', fontSize: 13, fontWeight: '700' },
  tabTextActive: { color: '#fff' },
  tabContent: { paddingHorizontal: 16, paddingBottom: 16 },
  card: { backgroundColor: '#0f172a', borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: '#1e293b', position: 'relative' },
  cardImage: { width: '100%', height: 160 },
  typeBadge: { position: 'absolute', top: 10, left: 10, backgroundColor: ROYAL_BLUE, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, borderWidth: 1, borderColor: GOLD },
  typeText: { color: '#fff', fontSize: 10, fontWeight: '800', textTransform: 'uppercase' },
  cardContent: { padding: 12 },
  cardPrice: { color: GOLD, fontSize: 16, fontWeight: '800', marginBottom: 4 },
  cardTitle: { color: '#fff', fontSize: 14, fontWeight: '700', marginBottom: 4 },
  cardLocation: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  cardLocationText: { color: '#64748b', fontSize: 11 },
  deleteBtn: { position: 'absolute', top: 10, right: 10, width: 32, height: 32, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  empty: { alignItems: 'center', paddingVertical: 40 },
  emptyTitle: { color: '#94a3b8', fontSize: 16, fontWeight: '700', marginTop: 12 },
  emptyDesc: { color: '#475569', fontSize: 13, marginTop: 4, textAlign: 'center', marginHorizontal: 24 },
  ctaBtn: { backgroundColor: ROYAL_BLUE, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10, marginTop: 16, borderWidth: 1, borderColor: GOLD },
  ctaBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginHorizontal: 16, marginTop: 8, padding: 14, backgroundColor: '#0f172a', borderRadius: 12, borderWidth: 1, borderColor: '#1e293b' },
  logoutText: { color: '#f87171', fontSize: 14, fontWeight: '700' },
});
