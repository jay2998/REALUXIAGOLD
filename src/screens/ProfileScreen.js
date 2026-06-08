import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, RefreshControl, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { User, Mail, Phone, MapPin, LogOut, Home, Heart, ShieldCheck, Trash2, Crown } from 'lucide-react-native';
import { getJson, deleteJson, formatPrice } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import Toast from 'react-native-toast-message';
import { useTheme } from '../context/ThemeContext';

const PropertyCard = ({ property, onPress, onDelete }) => {
  const { colors } = useTheme();
  const GOLD = colors?.gold || '#d4af37';

  const imageUrl = property.images?.[0]?.url || property.image || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80';
  return (
    <TouchableOpacity onPress={onPress} style={[styles.card, { backgroundColor: colors?.card || '#ffffff', borderColor: colors?.cardBorder || '#e2e8f0' }]} activeOpacity={0.9}>
      <Image source={{ uri: imageUrl }} style={styles.cardImage} resizeMode="cover" />
      <View style={[styles.typeBadge, { backgroundColor: GOLD, borderColor: GOLD }]}>
        <Text style={[styles.typeText, { color: '#fff' }]}>For {property.type === 'sale' ? 'Sale' : 'Rent'}</Text>
      </View>
      {onDelete && (
        <TouchableOpacity onPress={(e) => { e.stopPropagation(); onDelete(); }} style={styles.deleteBtn}>
          <Trash2 size={16} color="#f87171" />
        </TouchableOpacity>
      )}
      <View style={styles.cardContent}>
        <Text style={[styles.cardPrice, { color: GOLD }]}>{formatPrice(property.price)}</Text>
        <Text style={[styles.cardTitle, { color: colors?.text || '#0f172a' }]} numberOfLines={1}>{property.title}</Text>
        <View style={styles.cardLocation}>
          <MapPin size={12} color={colors?.muted || '#475569'} />
          <Text style={[styles.cardLocationText, { color: colors?.muted || '#475569' }]}>{property.location}, {property.city}</Text>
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
  const { user, token, signOut, updateUser } = useAuth();
  const { colors } = useTheme();
  const GOLD = colors?.gold || '#d4af37';
  const BG = colors?.bg || '#ffffff';
  const CARD = colors?.card || '#ffffff';

  const [activeTab, setActiveTab] = useState('listings');
  const [myListings, setMyListings] = useState([]);
  const [savedProperties, setSavedProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [listings, saved] = await Promise.all([
        getJson('/properties/mine', token),
        getJson('/properties/saved', token),
      ]);
      setMyListings(Array.isArray(listings) ? listings : []);
      setSavedProperties(Array.isArray(saved) ? saved : []);
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: 'Load Error',
        text2: 'Failed to sync your profile data'
      });
      setMyListings([]);
      setSavedProperties([]);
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
    if (token) {
      loadData();
      getJson('/auth/me', token).then(data => {
        if (data?.user) updateUser(data.user);
      }).catch(err => {
        console.error('Failed to refresh profile:', err);
      });
    }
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

  if (!token) {
    return (
      <ScrollView style={[styles.container, { backgroundColor: BG }]}>
        <View style={[styles.profileCard, { backgroundColor: CARD, borderColor: colors?.cardBorder || '#e2e8f0', alignItems: 'center', padding: 40 }]}>
          <Crown size={48} color={GOLD} />
          <Text style={[styles.name, { color: colors?.text || '#0f172a', marginTop: 16, textAlign: 'center' }]}>Welcome to Realuxia Gold</Text>
          <Text style={[styles.infoText, { color: colors?.muted || '#475569', textAlign: 'center', marginTop: 8, marginBottom: 24 }]}>
            Sign in to manage your profile and listings.
          </Text>
          <TouchableOpacity
            style={[styles.ctaBtn, { backgroundColor: GOLD, width: '100%' }]}
            onPress={() => navigation.navigate('Auth')}
          >
            <Text style={styles.ctaBtnText}>Sign In</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.ctaBtn, { backgroundColor: 'transparent', borderWidth: 1, borderColor: GOLD, width: '100%', marginTop: 8 }]}
            onPress={() => navigation.navigate('Auth')}
          >
            <Text style={[styles.ctaBtnText, { color: GOLD }]}>Create Account</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: BG }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={GOLD} />}
    >
      {/* Profile Card */}
      <View style={[styles.profileCard, { backgroundColor: CARD, borderColor: colors?.cardBorder || '#e2e8f0' }]}>
        <View style={[styles.avatar, { backgroundColor: GOLD, borderColor: GOLD }]}>
          <Crown size={28} color="#fff" />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 }}>
          <Text style={[styles.name, { color: colors?.text || '#0f172a' }]}>{user?.name || 'Realuxia Member'}</Text>
          {isAgent && <ShieldCheck size={16} color={GOLD} />}
        </View>
        <View style={[styles.roleBadge, isAgent ? { backgroundColor: GOLD, borderColor: GOLD, borderWidth: 1 } : { backgroundColor: colors?.muted || '#475569' }]}>
          <Text style={styles.roleText}>{isAgent ? 'Verified Agent' : 'Member'}</Text>
        </View>

        <View style={styles.infoRow}>
          <Mail size={14} color={colors?.muted || '#475569'} />
          <Text style={[styles.infoText, { color: colors?.muted || '#475569' }]}>{user?.email || 'No email'}</Text>
        </View>
        {user?.phone && (
          <View style={styles.infoRow}>
            <Phone size={14} color={colors?.muted || '#475569'} />
            <Text style={[styles.infoText, { color: colors?.muted || '#475569' }]}>{user.phone}</Text>
          </View>
        )}
        {user?.city && (
          <View style={styles.infoRow}>
            <MapPin size={14} color={colors?.muted || '#475569'} />
            <Text style={[styles.infoText, { color: colors?.muted || '#475569' }]}>{user.city}, Pakistan</Text>
          </View>
        )}
      </View>

      {/* Tabs */}
      <View style={[styles.tabBar, { backgroundColor: colors?.card || '#ffffff', borderColor: colors?.cardBorder || '#e2e8f0' }]}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'listings' && { backgroundColor: GOLD }]}
          onPress={() => setActiveTab('listings')}
        >
          <Text style={[styles.tabText, { color: activeTab === 'listings' ? '#fff' : colors?.muted || '#475569' }]}>
            {isAgent ? 'My Listings' : 'Recent Views'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'favorites' && { backgroundColor: GOLD }]}
          onPress={() => setActiveTab('favorites')}
        >
          <Text style={[styles.tabText, { color: activeTab === 'favorites' ? '#fff' : colors?.muted || '#475569' }]}>Saved</Text>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      <View style={styles.tabContent}>
        {activeTab === 'listings' && (
          loading ? (
            <View style={{ gap: 12 }}>
              {[1, 2].map(i => (
                <View key={i} style={[styles.card, { backgroundColor: colors?.card || '#ffffff', borderColor: colors?.cardBorder || '#e2e8f0' }]}>
                  <View style={[styles.cardImage, { backgroundColor: colors?.cardBorder || '#e2e8f0' }]} />
                </View>
              ))}
            </View>
          ) : myListings.length === 0 ? (
            <View style={styles.empty}>
              <Home size={40} color={colors?.muted || '#475569'} />
              <Text style={[styles.emptyTitle, { color: colors?.muted || '#475569' }]}>
                {isAgent ? 'No Listings Yet' : 'No Recent Views'}
              </Text>
              <Text style={[styles.emptyDesc, { color: colors?.muted || '#475569' }]}>
                {isAgent ? 'Post your first property to see it here.' : 'Start browsing properties to see them here.'}
              </Text>
              {isAgent && (
                <TouchableOpacity style={[styles.ctaBtn, { backgroundColor: GOLD }]} onPress={() => navigation.navigate('PostTab')}>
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
          savedProperties.length === 0 ? (
            <View style={styles.empty}>
              <Heart size={40} color={colors?.muted || '#475569'} />
              <Text style={[styles.emptyTitle, { color: colors?.muted || '#475569' }]}>No Saved Properties</Text>
              <Text style={[styles.emptyDesc, { color: colors?.muted || '#475569' }]}>Properties you save will appear here.</Text>
              <TouchableOpacity style={[styles.ctaBtn, { backgroundColor: GOLD }]} onPress={() => navigation.navigate('SearchTab')}>
                <Text style={styles.ctaBtnText}>Browse Properties</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={{ gap: 12 }}>
              {savedProperties.map(p => (
                <PropertyCard
                  key={p.id}
                  property={p}
                  onPress={() => navigation.navigate('PropertyDetails', { propertyId: p.id })}
                />
              ))}
            </View>
          )
        )}
      </View>

      {/* Logout */}
      <TouchableOpacity style={[styles.logoutBtn, { backgroundColor: colors?.card || '#ffffff', borderColor: colors?.cardBorder || '#e2e8f0' }]} onPress={handleLogout}>
        <LogOut size={18} color="#f87171" />
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>

      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  profileCard: { margin: 16, padding: 20, borderRadius: 20, alignItems: 'center', borderWidth: 1 },
  avatar: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  name: { fontSize: 20, fontWeight: '700' },
  roleBadge: { marginTop: 6, paddingHorizontal: 14, paddingVertical: 4, borderRadius: 20 },
  roleText: { color: '#fff', fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
  infoText: { fontSize: 13 },
  tabBar: { flexDirection: 'row', marginHorizontal: 16, marginBottom: 12, borderRadius: 12, padding: 4, borderWidth: 1 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  tabText: { fontSize: 13, fontWeight: '700' },
  tabContent: { paddingHorizontal: 16, paddingBottom: 16 },
  card: { borderRadius: 16, overflow: 'hidden', borderWidth: 1, position: 'relative' },
  cardImage: { width: '100%', height: 160 },
  typeBadge: { position: 'absolute', top: 10, left: 10, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, borderWidth: 1 },
  typeText: { color: '#fff', fontSize: 10, fontWeight: '800', textTransform: 'uppercase' },
  cardContent: { padding: 12 },
  cardPrice: { fontSize: 16, fontWeight: '800', marginBottom: 4 },
  cardTitle: { fontSize: 14, fontWeight: '700', marginBottom: 4 },
  cardLocation: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  cardLocationText: { fontSize: 11 },
  deleteBtn: { position: 'absolute', top: 10, right: 10, width: 32, height: 32, backgroundColor: 'rgba(0,0,0,0.1)', borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  empty: { alignItems: 'center', paddingVertical: 40 },
  emptyTitle: { fontSize: 16, fontWeight: '700', marginTop: 12 },
  emptyDesc: { fontSize: 13, marginTop: 4, textAlign: 'center', marginHorizontal: 24 },
  ctaBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10, marginTop: 16 },
  ctaBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginHorizontal: 16, marginTop: 8, padding: 14, borderRadius: 12, borderWidth: 1 },
  logoutText: { color: '#f87171', fontSize: 14, fontWeight: '700' },
});
