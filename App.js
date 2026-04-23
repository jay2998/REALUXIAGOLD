import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Linking,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as SecureStore from 'expo-secure-store';
import apiClient from './apiClient';

const BRAND = 'REALUXIA GOLD';
const brandIcon = require('./assets/images/realuxia-icon.png');
const MAJOR_CITIES = ['All Cities', 'Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar'];
const SORT_OPTIONS = [
  { key: 'newest', label: 'Newest' },
  { key: 'price_asc', label: 'Price: Low to High' },
  { key: 'price_desc', label: 'Price: High to Low' },
];
const PRICE_OPTIONS = [
  { key: 'any', label: 'Any Price' },
  { key: 'under1', label: 'Under 1 Cr' },
  { key: '1to3', label: '1-3 Cr' },
  { key: '3to6', label: '3-6 Cr' },
  { key: '6plus', label: '6+ Cr' },
];
const SESSION_KEYS = {
  token: 'realuxia.auth.token',
  user: 'realuxia.auth.user',
  favorites: 'realuxia.saved.favorites',
};

const TABS = [
  { key: 'home', label: 'Home', icon: 'home-outline' },
  { key: 'explore', label: 'Explore', icon: 'search-outline' },
  { key: 'post', label: 'Post', icon: 'add-circle-outline' },
  { key: 'help', label: 'Help', icon: 'help-circle-outline' },
  { key: 'profile', label: 'Profile', icon: 'person-outline' },
];

const DEMO_PROPERTIES = [
  {
    id: 'demo-1',
    createdAt: '2026-04-01T10:00:00.000Z',
    title: 'Modern villa with private lawn',
    price: '8.5 Crore',
    location: 'DHA Phase 6',
    city: 'Lahore',
    beds: 5,
    baths: 6,
    size: '1 Kanal',
    type: 'sale',
    category: 'House',
    description: 'A premium villa with landscaped lawn, double-height lounge, and elegant modern finishes.',
    images: ['https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&q=80'],
  },
  {
    id: 'demo-2',
    createdAt: '2026-04-02T10:00:00.000Z',
    title: 'Luxury apartment near the city center',
    price: '3.2 Crore',
    location: 'Gulberg',
    city: 'Lahore',
    beds: 3,
    baths: 4,
    size: '2200 sqft',
    type: 'sale',
    category: 'Apartment',
    description: 'A bright city apartment with concierge services and skyline views.',
    images: ['https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&q=80'],
  },
  {
    id: 'demo-3',
    createdAt: '2026-04-03T10:00:00.000Z',
    title: 'Contemporary family home for rent',
    price: '1.25 Lac',
    location: 'Bahria Town',
    city: 'Karachi',
    beds: 4,
    baths: 4,
    size: '10 Marla',
    type: 'rent',
    category: 'House',
    description: 'Ideal for families who want secure gated living with modern interiors.',
    images: ['https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&q=80'],
  },
  {
    id: 'demo-4',
    createdAt: '2026-04-04T10:00:00.000Z',
    title: 'Executive penthouse with skyline views',
    price: '6.8 Crore',
    location: 'Blue Area',
    city: 'Islamabad',
    beds: 4,
    baths: 5,
    size: '2800 sqft',
    type: 'sale',
    category: 'Penthouse',
    description: 'A refined penthouse with private terrace, glass facade, and elevated city views.',
    images: ['https://images.unsplash.com/photo-1523217582562-09d0def993a6?auto=format&fit=crop&q=80'],
  },
  {
    id: 'demo-5',
    createdAt: '2026-04-05T10:00:00.000Z',
    title: 'Elegant townhouse in a gated community',
    price: '2.1 Crore',
    location: 'DHA Phase 8',
    city: 'Rawalpindi',
    beds: 3,
    baths: 3,
    size: '8 Marla',
    type: 'sale',
    category: 'Townhouse',
    description: 'A stylish townhouse with modern finishes and peaceful community living.',
    images: ['https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&q=80'],
  },
  {
    id: 'demo-6',
    createdAt: '2026-04-06T10:00:00.000Z',
    title: 'Corporate office floor for lease',
    price: '4.5 Lac',
    location: 'Gulberg III',
    city: 'Lahore',
    beds: 0,
    baths: 2,
    size: '1800 sqft',
    type: 'rent',
    category: 'Commercial',
    description: 'A clean commercial floor for firms looking for a professional address.',
    images: ['https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&q=80'],
  },
  {
    id: 'demo-7',
    createdAt: '2026-04-07T10:00:00.000Z',
    title: 'Luxury family apartment near airport road',
    price: '1.8 Crore',
    location: 'Wapda Town',
    city: 'Faisalabad',
    beds: 3,
    baths: 3,
    size: '1600 sqft',
    type: 'sale',
    category: 'Apartment',
    description: 'A practical yet premium apartment for families seeking a calm neighborhood.',
    images: ['https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&q=80'],
  },
  {
    id: 'demo-8',
    createdAt: '2026-04-08T10:00:00.000Z',
    title: 'Premium rental house with lawn',
    price: '95 K',
    location: 'Bahria Enclave',
    city: 'Islamabad',
    beds: 4,
    baths: 4,
    size: '10 Marla',
    type: 'rent',
    category: 'House',
    description: 'Ideal for tenants wanting a polished rental with room to breathe.',
    images: ['https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&q=80'],
  },
];

const STATS = [
  { label: 'Premium Listings', value: '250+' },
  { label: 'Cities Covered', value: '12' },
  { label: 'Agent Support', value: '24/7' },
];

const FEATURES = [
  { title: 'Verified agents', text: 'Create trusted agent profiles and publish listings directly from the app.' },
  { title: 'Clean search flow', text: 'Browse homes, apartments, rentals, and commercial properties with confidence.' },
  { title: 'Fast support', text: 'Get help, share issues, and continue your property journey without leaving the app.' },
];

const SUPPORT_FAQS = [
  'How do I register as an agent?',
  'How do I post a property?',
  'Can I browse listings without signing in?',
];

function formatPrice(value) {
  if (!value) return 'Price on request';
  return String(value).startsWith('Rs.') || String(value).includes('Crore') || String(value).includes('Lac')
    ? String(value)
    : `Rs. ${value}`;
}

function initials(name = 'RG') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'RG';
}

function parsePriceValue(value) {
  if (!value) return null;
  const normalized = String(value).toLowerCase().replace(/,/g, '').trim();
  const number = parseFloat(normalized.replace(/[^0-9.]/g, ''));

  if (Number.isNaN(number)) return null;
  if (normalized.includes('crore')) return number * 10000000;
  if (normalized.includes('lac') || normalized.includes('lakh')) return number * 100000;
  if (normalized.includes('k')) return number * 1000;
  return number;
}

function matchesPriceBand(price, band) {
  if (band === 'any') return true;
  const value = parsePriceValue(price);
  if (value == null) return true;

  if (band === 'under1') return value < 10000000;
  if (band === '1to3') return value >= 10000000 && value < 30000000;
  if (band === '3to6') return value >= 30000000 && value < 60000000;
  if (band === '6plus') return value >= 60000000;
  return true;
}

function normalizePhoneForWhatsapp(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `92${digits.slice(1)}`;
  if (digits.startsWith('92')) return digits;
  return digits;
}

async function saveJsonValue(key, value) {
  await SecureStore.setItemAsync(key, JSON.stringify(value));
}

async function loadJsonValue(key, fallback) {
  const raw = await SecureStore.getItemAsync(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function AppButton({ title, onPress, variant = 'primary', icon, style, disabled = false }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.buttonBase,
        variant === 'primary' ? styles.buttonPrimary : styles.buttonSecondary,
        pressed && !disabled && styles.buttonPressed,
        disabled && styles.buttonDisabled,
        style,
      ]}
    >
      {icon ? <Ionicons name={icon} size={18} color={variant === 'primary' ? '#09101b' : '#f5d27a'} /> : null}
      <Text style={[styles.buttonText, variant === 'primary' ? styles.buttonTextPrimary : styles.buttonTextSecondary]}>
        {title}
      </Text>
    </Pressable>
  );
}

function SectionTitle({ eyebrow, title, subtitle }) {
  return (
    <View style={styles.sectionTitleWrap}>
      {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
      <Text style={styles.sectionTitle}>{title}</Text>
      {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
    </View>
  );
}

function Field({ label, value, onChangeText, placeholder, secureTextEntry, keyboardType, multiline, autoCapitalize = 'none' }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#6b7280"
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        multiline={multiline}
        autoCapitalize={autoCapitalize}
        style={[styles.input, multiline && styles.inputMultiline]}
      />
    </View>
  );
}

function PropertyCard({ property, onPress, compact = false, isFavorite = false, onToggleFavorite }) {
  const image = property.images?.[0] || property.image || DEMO_PROPERTIES[0].images[0];

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.propertyCard,
        compact && styles.propertyCardCompact,
        pressed && styles.cardPressed,
      ]}
    >
      <Image source={{ uri: image }} style={[styles.propertyImage, compact && styles.propertyImageCompact]} />
      <Pressable
        onPress={(event) => {
          event?.stopPropagation?.();
          onToggleFavorite?.();
        }}
        style={styles.favoriteButton}
      >
        <Ionicons name={isFavorite ? 'heart' : 'heart-outline'} size={18} color={isFavorite ? '#f5d27a' : '#fff'} />
      </Pressable>
      <View style={styles.propertyBody}>
        <View style={styles.propertyTopRow}>
          <Text style={styles.badge}>{property.type === 'rent' ? 'For Rent' : 'For Sale'}</Text>
          {property.isVerified ? <Text style={styles.verifiedTag}>Verified</Text> : null}
        </View>
        <Text style={styles.propertyTitle} numberOfLines={2}>
          {property.title}
        </Text>
        <Text style={styles.propertyLocation} numberOfLines={1}>
          {property.location}, {property.city}
        </Text>
        <Text style={styles.propertyPrice}>{formatPrice(property.price)}</Text>
        <Text style={styles.propertyMeta}>
          {property.beds || 0} beds  •  {property.baths || 0} baths  •  {property.size || 'N/A'}
        </Text>
      </View>
    </Pressable>
  );
}

function BrandHeader({ user, onPrimaryAction, primaryLabel, secondaryLabel, onSecondaryAction }) {
  return (
    <View style={styles.header}>
      <View style={styles.brandRow}>
        <Image source={brandIcon} style={styles.brandIcon} />
        <View style={styles.brandCopy}>
          <Text style={styles.brandName}>REALUXIA GOLD</Text>
          <Text style={styles.brandTag}>Luxury Property Marketplace</Text>
        </View>
        <View style={styles.userBadge}>
          <Text style={styles.userBadgeText}>{user ? initials(user.name) : 'RG'}</Text>
        </View>
      </View>
      <View style={styles.headerActions}>
        {secondaryLabel ? (
          <AppButton title={secondaryLabel} onPress={onSecondaryAction} variant="secondary" style={styles.headerButton} />
        ) : null}
        {primaryLabel ? (
          <AppButton title={primaryLabel} onPress={onPrimaryAction} variant="primary" style={styles.headerButton} />
        ) : null}
      </View>
    </View>
  );
}

export default function App() {
  const [screen, setScreen] = useState('login');
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [properties, setProperties] = useState(DEMO_PROPERTIES);
  const [liveStatus, setLiveStatus] = useState('Showing curated demo listings until live data is refreshed.');
  const [loadingListings, setLoadingListings] = useState(false);
  const [listingsAttempted, setListingsAttempted] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [selectedCity, setSelectedCity] = useState('All Cities');
  const [selectedListingType, setSelectedListingType] = useState('all');
  const [selectedSort, setSelectedSort] = useState('newest');
  const [selectedPriceBand, setSelectedPriceBand] = useState('any');
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    city: '',
    role: 'tenant',
  });
  const [authBusy, setAuthBusy] = useState(false);
  const [authToken, setAuthToken] = useState('');
  const [currentUser, setCurrentUser] = useState(null);
  const [postImages, setPostImages] = useState([]);
  const [photoLoading, setPhotoLoading] = useState(false);

  const [postForm, setPostForm] = useState({
    title: '',
    type: 'sale',
    category: 'House',
    price: '',
    city: '',
    location: '',
    beds: '',
    baths: '',
    size: '',
    description: '',
  });
  const [posting, setPosting] = useState(false);

  const [profileListings, setProfileListings] = useState([]);
  const [profileBusy, setProfileBusy] = useState(false);

  const filteredProperties = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    const cityQuery = selectedCity === 'All Cities' ? '' : selectedCity.toLowerCase();
    const typeQuery = selectedListingType;

    const list = properties.filter((item) => {
      const matchesText = !query
        || [item.title, item.location, item.city, item.category, item.description]
        .join(' ')
        .toLowerCase()
        .includes(query);
      const matchesCity = !cityQuery || item.city?.toLowerCase() === cityQuery;
      const matchesType = typeQuery === 'all' || item.type === typeQuery;
      const matchesPrice = matchesPriceBand(item.price, selectedPriceBand);
      return matchesText && matchesCity && matchesType && matchesPrice;
    });
    const sorted = [...list];

    if (selectedSort === 'price_asc' || selectedSort === 'price_desc') {
      sorted.sort((a, b) => {
        const av = parsePriceValue(a.price) ?? Number.POSITIVE_INFINITY;
        const bv = parsePriceValue(b.price) ?? Number.POSITIVE_INFINITY;
        return selectedSort === 'price_asc' ? av - bv : bv - av;
      });
    } else {
      sorted.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    }

    return sorted;
  }, [properties, searchText, selectedCity, selectedListingType, selectedSort, selectedPriceBand]);

  const favoriteProperties = useMemo(
    () => properties.filter((item) => favoriteIds.includes(item.id)),
    [properties, favoriteIds]
  );

  const loadListings = async ({ silent = false } = {}) => {
    if (!silent) setLoadingListings(true);

    try {
      const response = await apiClient.get('/properties');
      const list = Array.isArray(response.data) && response.data.length ? response.data : DEMO_PROPERTIES;
      setProperties(list);
      setLiveStatus(`Live listings loaded from backend. ${list.length} properties available.`);
      return list;
    } catch (error) {
      console.error(error);
      setProperties(DEMO_PROPERTIES);
      setLiveStatus('Live listings are unavailable right now. Showing polished demo properties instead.');
      return DEMO_PROPERTIES;
    } finally {
      setListingsAttempted(true);
      if (!silent) setLoadingListings(false);
    }
  };

  const loadProfile = async () => {
    if (!authToken) {
      setProfileListings([]);
      return;
    }

    setProfileBusy(true);
    try {
      const [meResponse, mineResponse] = await Promise.all([
        apiClient.get('/auth/me', { headers: { Authorization: `Bearer ${authToken}` } }),
        apiClient.get('/properties/mine', { headers: { Authorization: `Bearer ${authToken}` } }),
      ]);
      setCurrentUser(meResponse.data.user);
      setProfileListings(Array.isArray(mineResponse.data) ? mineResponse.data : []);
    } catch (error) {
      Alert.alert('Profile unavailable', error?.response?.data?.message || 'Unable to load profile details right now.');
      setProfileListings([]);
    } finally {
      setProfileBusy(false);
    }
  };

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const [savedToken, savedUser, savedFavorites] = await Promise.all([
          SecureStore.getItemAsync(SESSION_KEYS.token),
          SecureStore.getItemAsync(SESSION_KEYS.user),
          loadJsonValue(SESSION_KEYS.favorites, []),
        ]);

        if (Array.isArray(savedFavorites)) {
          setFavoriteIds(savedFavorites);
        }

        if (savedToken && savedUser) {
          try {
            const meResponse = await apiClient.get('/auth/me', {
              headers: { Authorization: `Bearer ${savedToken}` },
            });
            const restoredUser = meResponse.data.user || JSON.parse(savedUser);
            setAuthToken(savedToken);
            setCurrentUser(restoredUser);
            setScreen('home');
          } catch {
            await Promise.all([
              SecureStore.deleteItemAsync(SESSION_KEYS.token),
              SecureStore.deleteItemAsync(SESSION_KEYS.user),
            ]);
          }
        }

        await loadListings({ silent: true });
      } catch (error) {
        console.warn('Failed to restore session:', error);
      } finally {
        setHydrated(true);
      }
    };

    bootstrap();
  }, []);

  useEffect(() => {
    if (!hydrated) return;

    if (screen === 'explore' && !listingsAttempted && !loadingListings) {
      loadListings();
    }
  }, [screen, listingsAttempted, loadingListings, hydrated]);

  useEffect(() => {
    if (screen === 'profile') {
      loadProfile();
    }
  }, [screen]);

  const openProperty = (property) => {
    setSelectedProperty(property);
    setScreen('property');
  };

  const signIn = async () => {
    setAuthBusy(true);
    try {
      const response = await apiClient.post('/auth/login', loginForm);
      setAuthToken(response.data.token);
      setCurrentUser(response.data.user);
      await persistSession(response.data.token, response.data.user);
      setLiveStatus(`Welcome back, ${response.data.user.name}.`);
      setScreen('profile');
    } catch (error) {
      Alert.alert('Sign in failed', error?.response?.data?.message || error.message || 'Unable to sign in.');
    } finally {
      setAuthBusy(false);
    }
  };

  const register = async () => {
    setAuthBusy(true);
    try {
      const response = await apiClient.post('/auth/register', {
        name: registerForm.name,
        email: registerForm.email,
        password: registerForm.password,
        phone: registerForm.phone,
        city: registerForm.city,
        role: registerForm.role === 'agent' ? 'agent' : 'tenant',
      });
      setAuthToken(response.data.token);
      setCurrentUser(response.data.user);
      await persistSession(response.data.token, response.data.user);
      setLiveStatus(`Account created for ${response.data.user.name}.`);
      setScreen('profile');
    } catch (error) {
      Alert.alert('Registration failed', error?.response?.data?.message || error.message || 'Unable to create account.');
    } finally {
      setAuthBusy(false);
    }
  };

  const createProperty = async () => {
    if (!authToken) {
      Alert.alert('Sign in required', 'Please create or sign in to an agent account first.');
      setScreen('login');
      return;
    }

    if (currentUser?.role !== 'agent') {
      Alert.alert('Agent account required', 'Only agent accounts can publish new listings.');
      return;
    }

    setPosting(true);
    try {
      const formData = new FormData();
      Object.entries(postForm).forEach(([key, value]) => {
        formData.append(key, value?.toString?.() ?? '');
      });

      postImages.forEach((image, index) => {
        formData.append('images', {
          uri: image.uri,
          name: image.name || `property-${index + 1}.jpg`,
          type: image.type || 'image/jpeg',
        });
      });

      const response = await apiClient.post('/properties', formData, {
        headers: { Authorization: `Bearer ${authToken}` },
      });

      setLiveStatus(`Property published: ${response.data.title}`);
      setPostForm({
        title: '',
        type: 'sale',
        category: 'House',
        price: '',
        city: '',
        location: '',
        beds: '',
        baths: '',
        size: '',
        description: '',
      });
      setPostImages([]);
      await loadListings({ silent: true });
      setScreen('explore');
    } catch (error) {
      Alert.alert('Publish failed', error?.response?.data?.message || error.message || 'Unable to publish property.');
    } finally {
      setPosting(false);
    }
  };

  const signOut = () => {
    setAuthToken('');
    setCurrentUser(null);
    setProfileListings([]);
    setLiveStatus('You signed out.');
    setScreen('login');
    SecureStore.deleteItemAsync(SESSION_KEYS.token).catch(() => {});
    SecureStore.deleteItemAsync(SESSION_KEYS.user).catch(() => {});
  };

  const persistSession = async (token, user) => {
    await Promise.all([
      SecureStore.setItemAsync(SESSION_KEYS.token, token),
      SecureStore.setItemAsync(SESSION_KEYS.user, JSON.stringify(user)),
    ]);
  };

  const persistFavorites = async (nextIds) => {
    setFavoriteIds(nextIds);
    await saveJsonValue(SESSION_KEYS.favorites, nextIds);
  };

  const toggleFavorite = async (propertyId) => {
    const nextIds = favoriteIds.includes(propertyId)
      ? favoriteIds.filter((id) => id !== propertyId)
      : [...favoriteIds, propertyId];
    await persistFavorites(nextIds);
  };

  const pickPostImages = async () => {
    setPhotoLoading(true);
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission needed', 'Please allow photo access to upload property images.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 0.8,
        selectionLimit: 6,
      });

      if (!result.canceled) {
        const nextImages = (result.assets || [])
          .map((asset) => ({
            uri: asset.uri,
            name: asset.fileName || `property-${Date.now()}.jpg`,
            type: asset.mimeType || 'image/jpeg',
          }))
          .filter(Boolean);

        setPostImages((current) => [...current, ...nextImages].slice(0, 6));
      }
    } catch (error) {
      Alert.alert('Image upload failed', error.message || 'Unable to select photos right now.');
    } finally {
      setPhotoLoading(false);
    }
  };

  const removePostImage = (uri) => {
    setPostImages((current) => current.filter((image) => image.uri !== uri));
  };

  const openPhone = async (phone) => {
    const digits = String(phone || '').trim();
    if (!digits) return;
    const url = `tel:${digits}`;
    if (await Linking.canOpenURL(url)) {
      Linking.openURL(url);
    }
  };

  const openWhatsApp = async (phone) => {
    const normalized = normalizePhoneForWhatsapp(phone);
    if (!normalized) return;
    const url = `https://wa.me/${normalized}`;
    if (await Linking.canOpenURL(url)) {
      Linking.openURL(url);
    } else {
      Linking.openURL(url);
    }
  };

  const renderWelcome = () => (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.heroCard}>
        <View style={styles.heroBadgeRow}>
          <View style={styles.heroBadge}>
            <Ionicons name="sparkles-outline" size={16} color="#09101b" />
            <Text style={styles.heroBadgeText}>Official Mobile App</Text>
          </View>
          <View style={styles.heroBadgeOutline}>
            <Text style={styles.heroBadgeOutlineText}>Trusted real estate</Text>
          </View>
        </View>

        <Image source={brandIcon} style={styles.heroLogo} />
        <Text style={styles.heroBrand}>REALUXIA GOLD</Text>
        <Text style={styles.heroKicker}>Luxury Property Marketplace</Text>
        <Text style={styles.heroCopy}>
          A polished mobile experience for browsing homes, managing listings, and connecting buyers with trusted agents.
        </Text>

        <View style={styles.heroActions}>
          <AppButton title="Login" icon="log-in-outline" onPress={() => setScreen('login')} />
          <AppButton title="Register" icon="person-add-outline" onPress={() => setScreen('register')} variant="secondary" />
        </View>
        <View style={styles.heroActions}>
          <AppButton title="Explore homes" icon="search" onPress={() => setScreen('explore')} variant="secondary" />
          <AppButton title="Register agent" icon="business-outline" onPress={() => {
            setRegisterForm((prev) => ({ ...prev, role: 'agent' }));
            setScreen('register');
          }} variant="secondary" />
        </View>
      </View>

      <View style={styles.statsGrid}>
        {STATS.map((item) => (
          <View key={item.label} style={styles.statCard}>
            <Text style={styles.statValue}>{item.value}</Text>
            <Text style={styles.statLabel}>{item.label}</Text>
          </View>
        ))}
      </View>

      <SectionTitle
        eyebrow="Featured"
        title="Curated listings"
        subtitle="A clean starting point before you switch to live backend data."
      />
      <View style={styles.cardStack}>
        {DEMO_PROPERTIES.slice(0, 2).map((item) => (
          <PropertyCard key={item.id} property={item} onPress={() => openProperty(item)} />
        ))}
      </View>

      <SectionTitle eyebrow="Why it feels official" title="Built for trust" />
      <View style={styles.featureGrid}>
        {FEATURES.map((item) => (
          <View key={item.title} style={styles.featureCard}>
            <Text style={styles.featureTitle}>{item.title}</Text>
            <Text style={styles.featureText}>{item.text}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );

  const renderHome = () => (
    <ScrollView contentContainerStyle={styles.page}>
      <SectionTitle
        eyebrow="Dashboard"
        title={`Welcome${currentUser?.name ? `, ${currentUser.name}` : ''}`}
        subtitle={liveStatus}
      />
      <View style={styles.quickRow}>
        <AppButton title="Refresh live listings" icon="refresh-outline" onPress={() => loadListings()} />
        <AppButton title="Open explore" icon="grid-outline" onPress={() => setScreen('explore')} variant="secondary" />
      </View>
      <View style={styles.profileCard}>
        <Text style={styles.profileTitle}>Your app is live on iPhone</Text>
        <Text style={styles.profileText}>
          Use the tabs below to search homes, publish listings as an agent, read support help, and manage your profile.
        </Text>
      </View>
      <SectionTitle eyebrow="Latest" title="Popular listings" subtitle="Tap any card to open the full details view." />
      {loadingListings ? (
        <ActivityIndicator color="#d4af37" />
      ) : (
        <View style={styles.cardStack}>
          {properties.slice(0, 3).map((item) => (
            <PropertyCard
              key={item.id}
              property={item}
              onPress={() => openProperty(item)}
              isFavorite={favoriteIds.includes(item.id)}
              onToggleFavorite={() => toggleFavorite(item.id)}
            />
          ))}
        </View>
      )}
    </ScrollView>
  );

  const renderExplore = () => (
    <View style={styles.page}>
      <SectionTitle
        eyebrow="Explore"
        title="Search listings"
        subtitle="Browse by city, location, keyword, or listing type."
      />
      <Field
        label="Search"
        value={searchText}
        onChangeText={setSearchText}
        placeholder="Try Lahore, DHA, apartment..."
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
        {MAJOR_CITIES.map((city) => (
          <Pressable
            key={city}
            onPress={() => setSelectedCity(city)}
            style={[styles.cityChip, selectedCity === city && styles.cityChipActive]}
          >
            <Text style={[styles.cityChipText, selectedCity === city && styles.cityChipTextActive]}>{city}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
        {[
          { key: 'all', label: 'All Listings' },
          { key: 'sale', label: 'For Sale' },
          { key: 'rent', label: 'For Rent' },
        ].map((item) => (
          <Pressable
            key={item.key}
            onPress={() => setSelectedListingType(item.key)}
            style={[styles.typeChip, selectedListingType === item.key && styles.typeChipActive]}
          >
            <Text style={[styles.typeChipText, selectedListingType === item.key && styles.typeChipTextActive]}>{item.label}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
        {PRICE_OPTIONS.map((option) => (
          <Pressable
            key={option.key}
            onPress={() => setSelectedPriceBand(option.key)}
            style={[styles.typeChip, selectedPriceBand === option.key && styles.typeChipActive]}
          >
            <Text style={[styles.typeChipText, selectedPriceBand === option.key && styles.typeChipTextActive]}>{option.label}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
        {SORT_OPTIONS.map((option) => (
          <Pressable
            key={option.key}
            onPress={() => setSelectedSort(option.key)}
            style={[styles.typeChip, selectedSort === option.key && styles.typeChipActive]}
          >
            <Text style={[styles.typeChipText, selectedSort === option.key && styles.typeChipTextActive]}>{option.label}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <View style={styles.quickRow}>
        <AppButton title="Refresh live data" icon="refresh-outline" onPress={() => loadListings()} />
        <AppButton title="Show demos" icon="albums-outline" onPress={() => setProperties(DEMO_PROPERTIES)} variant="secondary" />
      </View>
      <Text style={styles.liveStatus}>
        {liveStatus}
        {'\n'}
        {filteredProperties.length} listings available
      </Text>

      {loadingListings ? (
        <ActivityIndicator color="#d4af37" style={{ marginTop: 16 }} />
      ) : (
        <FlatList
          data={filteredProperties}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <PropertyCard
              property={item}
              onPress={() => openProperty(item)}
              compact
              isFavorite={favoriteIds.includes(item.id)}
              onToggleFavorite={() => toggleFavorite(item.id)}
            />
          )}
          contentContainerStyle={{ paddingBottom: 140, gap: 14 }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );

  const renderProperty = () => {
    const property = selectedProperty || properties[0] || DEMO_PROPERTIES[0];
    const image = property.images?.[0] || property.image || DEMO_PROPERTIES[0].images[0];
    const isFavorite = favoriteIds.includes(property.id);
    const agentPhone = property.agent?.phone || '';
    const agentName = property.agent?.name || 'Listed on Realuxia Gold';

    return (
      <ScrollView contentContainerStyle={styles.page}>
        <View style={styles.detailTopRow}>
          <AppButton title="Back to explore" icon="arrow-back-outline" onPress={() => setScreen('explore')} variant="secondary" style={{ flex: 1 }} />
          <AppButton
            title={isFavorite ? 'Saved' : 'Save'}
            icon={isFavorite ? 'heart' : 'heart-outline'}
            onPress={() => toggleFavorite(property.id)}
            variant="secondary"
            style={{ flex: 1 }}
          />
        </View>
        <Image source={{ uri: image }} style={styles.detailImage} />
        <Text style={styles.badge}>{property.type === 'rent' ? 'For Rent' : 'For Sale'}</Text>
        <Text style={styles.detailTitle}>{property.title}</Text>
        <Text style={styles.detailLocation}>
          {property.location}, {property.city}
        </Text>
        <Text style={styles.detailPrice}>{formatPrice(property.price)}</Text>

        <View style={styles.detailGrid}>
          <View style={styles.detailTile}>
            <Text style={styles.detailTileLabel}>Beds</Text>
            <Text style={styles.detailTileValue}>{property.beds || 0}</Text>
          </View>
          <View style={styles.detailTile}>
            <Text style={styles.detailTileLabel}>Baths</Text>
            <Text style={styles.detailTileValue}>{property.baths || 0}</Text>
          </View>
          <View style={styles.detailTile}>
            <Text style={styles.detailTileLabel}>Size</Text>
            <Text style={styles.detailTileValue}>{property.size || 'N/A'}</Text>
          </View>
          <View style={styles.detailTile}>
            <Text style={styles.detailTileLabel}>Category</Text>
            <Text style={styles.detailTileValue}>{property.category || 'Home'}</Text>
          </View>
        </View>

        <Text style={styles.sectionLabel}>About the property</Text>
        <Text style={styles.detailDescription}>{property.description || 'No description available.'}</Text>

        <View style={styles.agentCard}>
          <Text style={styles.agentTitle}>Contact agent</Text>
          <Text style={styles.agentName}>{agentName}</Text>
          <Text style={styles.agentMeta}>{agentPhone || 'Agent contact details will appear here when available.'}</Text>
          <View style={styles.quickRow}>
            <AppButton
              title="Call"
              icon="call-outline"
              onPress={() => (agentPhone ? openPhone(agentPhone) : Alert.alert('No phone number', 'This listing does not have a phone number yet.'))}
              style={{ flex: 1 }}
            />
            <AppButton
              title="WhatsApp"
              icon="logo-whatsapp"
              onPress={() => (agentPhone ? openWhatsApp(agentPhone) : Alert.alert('No WhatsApp number', 'This listing does not have a WhatsApp number yet.'))}
              variant="secondary"
              style={{ flex: 1 }}
            />
          </View>
        </View>

        <AppButton title="Talk to support" icon="chatbubble-ellipses-outline" onPress={() => setScreen('help')} style={{ marginTop: 4 }} />
      </ScrollView>
    );
  };

  const renderLogin = () => (
    <ScrollView contentContainerStyle={styles.page}>
      <SectionTitle
        eyebrow="Login"
        title="Welcome back"
        subtitle="Sign in to manage your profile, listings, and saved property flows."
      />
      <Field
        label="Email"
        value={loginForm.email}
        onChangeText={(email) => setLoginForm((prev) => ({ ...prev, email }))}
        placeholder="name@example.com"
        keyboardType="email-address"
      />
      <Field
        label="Password"
        value={loginForm.password}
        onChangeText={(password) => setLoginForm((prev) => ({ ...prev, password }))}
        placeholder="Enter your password"
        secureTextEntry
      />

      <AppButton title={authBusy ? 'Signing in...' : 'Sign in'} icon="log-in-outline" onPress={signIn} disabled={authBusy} />
      <AppButton title="Go to register" icon="person-add-outline" onPress={() => setScreen('register')} variant="secondary" />
      <AppButton title="Browse as guest" icon="search-outline" onPress={() => setScreen('explore')} variant="secondary" />
    </ScrollView>
  );

  const renderRegister = () => (
    <ScrollView contentContainerStyle={styles.page}>
      <SectionTitle
        eyebrow="Register"
        title="Create your account"
        subtitle="Choose User or Agent to match how you want to use the app. Phone is optional."
      />
      <Field
        label="Full name"
        value={registerForm.name}
        onChangeText={(name) => setRegisterForm((prev) => ({ ...prev, name }))}
        placeholder="Your full name"
        autoCapitalize="words"
      />
      <Field
        label="Email"
        value={registerForm.email}
        onChangeText={(email) => setRegisterForm((prev) => ({ ...prev, email }))}
        placeholder="name@example.com"
        keyboardType="email-address"
      />
      <Field
        label="Password"
        value={registerForm.password}
        onChangeText={(password) => setRegisterForm((prev) => ({ ...prev, password }))}
        placeholder="Create a password"
        secureTextEntry
      />
      <Field
        label="Phone"
        value={registerForm.phone}
        onChangeText={(phone) => setRegisterForm((prev) => ({ ...prev, phone }))}
        placeholder="Optional"
        keyboardType="phone-pad"
      />
      <Field
        label="City"
        value={registerForm.city}
        onChangeText={(city) => setRegisterForm((prev) => ({ ...prev, city }))}
        placeholder="Lahore"
        autoCapitalize="words"
      />

      <View style={styles.field}>
        <Text style={styles.label}>Account type</Text>
        <View style={styles.segmentRow}>
          <Pressable
            onPress={() => setRegisterForm((prev) => ({ ...prev, role: 'tenant' }))}
            style={[styles.segmentButton, registerForm.role === 'tenant' && styles.segmentButtonActive]}
          >
            <Text style={[styles.segmentText, registerForm.role === 'tenant' && styles.segmentTextActive]}>User</Text>
          </Pressable>
          <Pressable
            onPress={() => setRegisterForm((prev) => ({ ...prev, role: 'agent' }))}
            style={[styles.segmentButton, registerForm.role === 'agent' && styles.segmentButtonActive]}
          >
            <Text style={[styles.segmentText, registerForm.role === 'agent' && styles.segmentTextActive]}>Agent</Text>
          </Pressable>
        </View>
      </View>

      <AppButton title={authBusy ? 'Creating...' : 'Create account'} icon="checkmark-circle-outline" onPress={register} disabled={authBusy} />
      <AppButton title="Already have an account?" icon="log-in-outline" onPress={() => setScreen('login')} variant="secondary" />
      <AppButton title="Browse as guest" icon="search-outline" onPress={() => setScreen('explore')} variant="secondary" />
    </ScrollView>
  );

  const renderPost = () => {
    const canPost = currentUser?.role === 'agent';

    return (
      <ScrollView contentContainerStyle={styles.page}>
        <SectionTitle
          eyebrow="Post"
          title="Publish a property"
          subtitle="Agents can add listings directly from the mobile app."
        />

        {!authToken ? (
          <View style={styles.noticeCard}>
            <Text style={styles.noticeTitle}>Sign in first</Text>
            <Text style={styles.noticeText}>Create an agent account or sign in before publishing a listing.</Text>
            <AppButton title="Go to login" icon="log-in-outline" onPress={() => setScreen('login')} />
          </View>
        ) : !canPost ? (
          <View style={styles.noticeCard}>
            <Text style={styles.noticeTitle}>Agent account required</Text>
            <Text style={styles.noticeText}>Your current account is a user account. Switch to an agent account to post properties.</Text>
            <AppButton
              title="Register as agent"
              icon="business-outline"
              onPress={() => {
                setRegisterForm((prev) => ({ ...prev, role: 'agent' }));
                setScreen('register');
              }}
            />
          </View>
        ) : (
          <>
            <Field
              label="Title"
              value={postForm.title}
              onChangeText={(title) => setPostForm((prev) => ({ ...prev, title }))}
              placeholder="Luxury villa for sale"
            />
            <Field
              label="Price"
              value={postForm.price}
              onChangeText={(price) => setPostForm((prev) => ({ ...prev, price }))}
              placeholder="8.5 Crore"
            />
            <Field
              label="City"
              value={postForm.city}
              onChangeText={(city) => setPostForm((prev) => ({ ...prev, city }))}
              placeholder="Lahore"
              autoCapitalize="words"
            />
            <Field
              label="Location"
              value={postForm.location}
              onChangeText={(location) => setPostForm((prev) => ({ ...prev, location }))}
              placeholder="DHA Phase 6"
            />
            <Field
              label="Beds"
              value={postForm.beds}
              onChangeText={(beds) => setPostForm((prev) => ({ ...prev, beds }))}
              placeholder="5"
              keyboardType="numeric"
            />
            <Field
              label="Baths"
              value={postForm.baths}
              onChangeText={(baths) => setPostForm((prev) => ({ ...prev, baths }))}
              placeholder="6"
              keyboardType="numeric"
            />
            <Field
              label="Size"
              value={postForm.size}
              onChangeText={(size) => setPostForm((prev) => ({ ...prev, size }))}
              placeholder="1 Kanal"
            />
            <Field
              label="Description"
              value={postForm.description}
              onChangeText={(description) => setPostForm((prev) => ({ ...prev, description }))}
              placeholder="Write a detailed listing description..."
              multiline
            />

            <View style={styles.photoSection}>
              <View style={styles.photoSectionHeader}>
                <Text style={styles.label}>Photos</Text>
                <Text style={styles.photoHint}>{postImages.length}/6 selected</Text>
              </View>
              <AppButton
                title={photoLoading ? 'Opening gallery...' : 'Add photos'}
                icon="image-outline"
                onPress={pickPostImages}
                variant="secondary"
                disabled={photoLoading}
              />
              {postImages.length ? (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.photoStrip}>
                  {postImages.map((image) => (
                    <View key={image.uri} style={styles.photoThumbWrap}>
                      <Image source={{ uri: image.uri }} style={styles.photoThumb} />
                      <Pressable onPress={() => removePostImage(image.uri)} style={styles.photoRemove}>
                        <Ionicons name="close" size={14} color="#09101b" />
                      </Pressable>
                    </View>
                  ))}
                </ScrollView>
              ) : (
                <Text style={styles.helperText}>Add up to 6 photos to make the listing feel complete.</Text>
              )}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Listing type</Text>
              <View style={styles.segmentRow}>
                <Pressable
                  onPress={() => setPostForm((prev) => ({ ...prev, type: 'sale' }))}
                  style={[styles.segmentButton, postForm.type === 'sale' && styles.segmentButtonActive]}
                >
                  <Text style={[styles.segmentText, postForm.type === 'sale' && styles.segmentTextActive]}>Sale</Text>
                </Pressable>
                <Pressable
                  onPress={() => setPostForm((prev) => ({ ...prev, type: 'rent' }))}
                  style={[styles.segmentButton, postForm.type === 'rent' && styles.segmentButtonActive]}
                >
                  <Text style={[styles.segmentText, postForm.type === 'rent' && styles.segmentTextActive]}>Rent</Text>
                </Pressable>
              </View>
            </View>

            <AppButton
              title={posting ? 'Publishing...' : 'Publish listing'}
              icon="cloud-upload-outline"
              onPress={createProperty}
              disabled={posting}
            />
          </>
        )}
      </ScrollView>
    );
  };

  const renderHelp = () => (
    <ScrollView contentContainerStyle={styles.page}>
      <SectionTitle
        eyebrow="Help"
        title="Support and guidance"
        subtitle="A professional help section for buyers, sellers, tenants, and agents."
      />
      <View style={styles.supportCard}>
        <Text style={styles.supportTitle}>Realuxia Gold Support</Text>
        <Text style={styles.supportLine}>Email: support@realuxiagold.com</Text>
        <Text style={styles.supportLine}>Phone: +92 300 0000000</Text>
        <Text style={styles.supportLine}>Hours: 9:00 AM - 8:00 PM</Text>
      </View>

      <View style={styles.faqList}>
        {SUPPORT_FAQS.map((item) => (
          <View key={item} style={styles.faqCard}>
            <Text style={styles.faqQuestion}>{item}</Text>
            <Text style={styles.faqAnswer}>We can add a guided flow for this in the next iteration.</Text>
          </View>
        ))}
      </View>

      <View style={styles.quickRow}>
        <AppButton title="Call support" icon="call-outline" onPress={() => Alert.alert('Call support', 'Use +92 300 0000000')} />
        <AppButton title="Email support" icon="mail-outline" onPress={() => Alert.alert('Email support', 'support@realuxiagold.com')} variant="secondary" />
      </View>
    </ScrollView>
  );

  const renderProfile = () => (
    <ScrollView contentContainerStyle={styles.page}>
      <SectionTitle
        eyebrow="Profile"
        title={currentUser ? currentUser.name : 'Your account'}
        subtitle={currentUser ? `${currentUser.email} • ${currentUser.role}` : 'Sign in to unlock your profile and listings.'}
      />

      {currentUser ? (
        <View style={styles.profileCard}>
          <View style={styles.profileAvatar}>
            <Text style={styles.profileAvatarText}>{initials(currentUser.name)}</Text>
          </View>
          <Text style={styles.profileTitle}>{currentUser.name}</Text>
          <Text style={styles.profileText}>{currentUser.email}</Text>
          <Text style={styles.profileText}>Role: {currentUser.role}</Text>
          <Text style={styles.profileText}>City: {currentUser.city || 'N/A'}</Text>
          <Text style={styles.profileText}>Phone: {currentUser.phone || 'N/A'}</Text>
        </View>
      ) : (
        <View style={styles.noticeCard}>
          <Text style={styles.noticeTitle}>Not signed in</Text>
          <Text style={styles.noticeText}>Login or register to manage your profile and listings.</Text>
          <AppButton title="Go to login" icon="log-in-outline" onPress={() => setScreen('login')} />
        </View>
      )}

      <View style={styles.quickRow}>
        <AppButton title="Sign out" icon="log-out-outline" onPress={signOut} variant="secondary" />
        <AppButton title="Refresh profile" icon="refresh-outline" onPress={loadProfile} />
      </View>

      <SectionTitle eyebrow="My listings" title="Listings published by you" />
      {profileBusy ? (
        <ActivityIndicator color="#d4af37" />
      ) : profileListings.length ? (
        <View style={styles.cardStack}>
          {profileListings.map((item) => (
            <PropertyCard
              key={item.id}
              property={item}
              onPress={() => openProperty(item)}
              compact
              isFavorite={favoriteIds.includes(item.id)}
              onToggleFavorite={() => toggleFavorite(item.id)}
            />
          ))}
        </View>
      ) : (
        <View style={styles.noticeCard}>
          <Text style={styles.noticeTitle}>No listings yet</Text>
          <Text style={styles.noticeText}>Agent listings will appear here after you publish them.</Text>
        </View>
      )}

      <SectionTitle eyebrow="Saved" title="Favorites and saved listings" />
      {favoriteProperties.length ? (
        <View style={styles.cardStack}>
          {favoriteProperties.map((item) => (
            <PropertyCard
              key={item.id}
              property={item}
              onPress={() => openProperty(item)}
              compact
              isFavorite
              onToggleFavorite={() => toggleFavorite(item.id)}
            />
          ))}
        </View>
      ) : (
        <View style={styles.noticeCard}>
          <Text style={styles.noticeTitle}>No favorites yet</Text>
          <Text style={styles.noticeText}>Tap the heart on any property to save it here.</Text>
        </View>
      )}
    </ScrollView>
  );

  const renderScreen = () => {
    switch (screen) {
      case 'home':
        return renderHome();
      case 'explore':
        return renderExplore();
      case 'property':
        return renderProperty();
      case 'login':
        return renderLogin();
      case 'register':
        return renderRegister();
      case 'post':
        return renderPost();
      case 'help':
        return renderHelp();
      case 'profile':
        return renderProfile();
      default:
        return renderWelcome();
    }
  };

  const showBottomNav = !['login', 'register'].includes(screen);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <View style={styles.shell}>
        <BrandHeader
          user={currentUser}
          primaryLabel={showBottomNav ? 'Refresh' : 'Explore'}
          onPrimaryAction={showBottomNav ? () => loadListings() : () => setScreen('explore')}
          secondaryLabel={showBottomNav ? 'Home' : 'Register'}
          onSecondaryAction={showBottomNav ? () => setScreen('home') : () => setScreen('register')}
        />

        <View style={styles.content}>{renderScreen()}</View>

        {showBottomNav ? (
          <View style={styles.navBar}>
            {TABS.map((tab) => (
              <Pressable
                key={tab.key}
                onPress={() => setScreen(tab.key)}
                style={({ pressed }) => [
                  styles.navItem,
                  screen === tab.key && styles.navItemActive,
                  pressed && styles.navPressed,
                ]}
              >
                <Ionicons
                  name={tab.icon}
                  size={19}
                  color={screen === tab.key ? '#09101b' : '#a7b0be'}
                />
                <Text style={[styles.navText, screen === tab.key && styles.navTextActive]}>{tab.label}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#060b14',
  },
  shell: {
    flex: 1,
    backgroundColor: '#060b14',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(212,175,55,0.12)',
    backgroundColor: '#08111d',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  brandIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
  },
  brandCopy: {
    flex: 1,
  },
  brandName: {
    color: '#f8fafc',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1,
  },
  brandTag: {
    color: '#9aa4b2',
    marginTop: 2,
    fontSize: 12,
  },
  userBadge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(212,175,55,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userBadgeText: {
    color: '#f5d27a',
    fontWeight: '900',
    letterSpacing: 1,
  },
  headerActions: {
    marginTop: 12,
    flexDirection: 'row',
    gap: 10,
  },
  headerButton: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  page: {
    padding: 16,
    paddingBottom: 120,
    gap: 14,
  },
  heroCard: {
    backgroundColor: '#0c1424',
    borderRadius: 30,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.16)',
    gap: 14,
  },
  heroBadgeRow: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#f5d27a',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  heroBadgeText: {
    color: '#09101b',
    fontWeight: '900',
    fontSize: 12,
  },
  heroBadgeOutline: {
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.35)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(212,175,55,0.08)',
  },
  heroBadgeOutlineText: {
    color: '#f5d27a',
    fontWeight: '700',
    fontSize: 12,
  },
  heroLogo: {
    width: 96,
    height: 96,
    borderRadius: 28,
    alignSelf: 'flex-start',
  },
  heroBrand: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 1,
    lineHeight: 36,
  },
  heroKicker: {
    color: '#f5d27a',
    letterSpacing: 1.5,
    fontSize: 14,
    fontWeight: '800',
  },
  heroTitle: {
    color: '#fff',
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '900',
  },
  heroCopy: {
    color: '#c5ceda',
    fontSize: 15,
    lineHeight: 22,
  },
  heroActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCard: {
    flexGrow: 1,
    minWidth: 100,
    backgroundColor: '#101827',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.10)',
  },
  statValue: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '900',
  },
  statLabel: {
    color: '#9aa4b2',
    marginTop: 6,
    fontSize: 12,
  },
  sectionTitleWrap: {
    gap: 4,
    marginTop: 4,
  },
  eyebrow: {
    color: '#f5d27a',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  sectionTitle: {
    color: '#f8fafc',
    fontSize: 24,
    fontWeight: '900',
    lineHeight: 30,
  },
  sectionSubtitle: {
    color: '#9aa4b2',
    fontSize: 14,
    lineHeight: 20,
  },
  cardStack: {
    gap: 14,
  },
  featureGrid: {
    gap: 12,
  },
  featureCard: {
    backgroundColor: '#101827',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.10)',
    gap: 6,
  },
  featureTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  },
  featureText: {
    color: '#a7b0be',
    lineHeight: 20,
  },
  quickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  detailTopRow: {
    flexDirection: 'row',
    gap: 10,
  },
  chipRow: {
    gap: 10,
    paddingVertical: 4,
    paddingRight: 8,
  },
  cityChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: '#0f1625',
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.12)',
  },
  cityChipActive: {
    backgroundColor: 'rgba(245,210,122,0.16)',
    borderColor: 'rgba(245,210,122,0.45)',
  },
  cityChipText: {
    color: '#c5ceda',
    fontWeight: '700',
    fontSize: 12,
  },
  cityChipTextActive: {
    color: '#f5d27a',
  },
  typeChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: '#0f1625',
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.12)',
  },
  typeChipActive: {
    backgroundColor: 'rgba(245,210,122,0.16)',
    borderColor: 'rgba(245,210,122,0.45)',
  },
  typeChipText: {
    color: '#c5ceda',
    fontWeight: '700',
    fontSize: 12,
  },
  typeChipTextActive: {
    color: '#f5d27a',
  },
  propertyCard: {
    backgroundColor: '#0f1625',
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.10)',
  },
  propertyCardCompact: {
    flexDirection: 'row',
  },
  favoriteButton: {
    position: 'absolute',
    right: 12,
    top: 12,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(9,16,27,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardPressed: {
    transform: [{ scale: 0.99 }],
    opacity: 0.96,
  },
  propertyImage: {
    width: '100%',
    height: 190,
  },
  propertyImageCompact: {
    width: 120,
    height: 150,
  },
  propertyBody: {
    padding: 16,
    gap: 8,
    flex: 1,
    minHeight: 150,
  },
  propertyTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(245,210,122,0.14)',
    color: '#f5d27a',
    fontWeight: '900',
    fontSize: 11,
    overflow: 'hidden',
  },
  verifiedTag: {
    color: '#34d399',
    fontSize: 11,
    fontWeight: '800',
  },
  propertyTitle: {
    color: '#fff',
    fontSize: 18,
    lineHeight: 23,
    fontWeight: '900',
  },
  propertyLocation: {
    color: '#9aa4b2',
    fontSize: 13,
  },
  propertyPrice: {
    color: '#f5d27a',
    fontSize: 18,
    fontWeight: '900',
  },
  propertyMeta: {
    color: '#c5ceda',
    fontSize: 12,
  },
  input: {
    backgroundColor: '#0f1625',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.12)',
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: '#fff',
    fontSize: 15,
  },
  inputMultiline: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  field: {
    gap: 8,
  },
  label: {
    color: '#d7dde7',
    fontSize: 13,
    fontWeight: '700',
  },
  segmentRow: {
    flexDirection: 'row',
    gap: 10,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0f1625',
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.12)',
  },
  segmentButtonActive: {
    backgroundColor: 'rgba(245,210,122,0.16)',
    borderColor: 'rgba(245,210,122,0.45)',
  },
  segmentText: {
    color: '#9aa4b2',
    fontWeight: '800',
  },
  segmentTextActive: {
    color: '#f5d27a',
  },
  buttonBase: {
    minHeight: 48,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  buttonPrimary: {
    backgroundColor: '#f5d27a',
  },
  buttonSecondary: {
    backgroundColor: '#0f1625',
    borderWidth: 1,
    borderColor: 'rgba(245,210,122,0.35)',
  },
  buttonPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    fontWeight: '900',
    fontSize: 14,
  },
  buttonTextPrimary: {
    color: '#09101b',
  },
  buttonTextSecondary: {
    color: '#f5d27a',
  },
  profileCard: {
    backgroundColor: '#101827',
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.10)',
    gap: 8,
    alignItems: 'flex-start',
  },
  profileAvatar: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: 'rgba(245,210,122,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(245,210,122,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  profileAvatarText: {
    color: '#f5d27a',
    fontWeight: '900',
    fontSize: 22,
  },
  profileTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '900',
  },
  profileText: {
    color: '#b9c2cf',
    lineHeight: 20,
  },
  supportCard: {
    backgroundColor: '#101827',
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.10)',
    gap: 6,
  },
  supportTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '900',
  },
  supportLine: {
    color: '#b9c2cf',
    lineHeight: 20,
  },
  faqList: {
    gap: 12,
  },
  faqCard: {
    backgroundColor: '#0f1625',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.10)',
    padding: 16,
    gap: 4,
  },
  faqQuestion: {
    color: '#fff',
    fontWeight: '800',
  },
  faqAnswer: {
    color: '#a7b0be',
    lineHeight: 20,
  },
  noticeCard: {
    backgroundColor: '#101827',
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.10)',
    gap: 8,
  },
  noticeTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '900',
  },
  noticeText: {
    color: '#b9c2cf',
    lineHeight: 20,
  },
  liveStatus: {
    color: '#d5dbe4',
    fontSize: 12,
    lineHeight: 18,
  },
  detailImage: {
    width: '100%',
    height: 250,
    borderRadius: 24,
  },
  detailTitle: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '900',
    lineHeight: 34,
  },
  detailLocation: {
    color: '#a7b0be',
    fontSize: 14,
  },
  detailPrice: {
    color: '#f5d27a',
    fontSize: 24,
    fontWeight: '900',
  },
  detailGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  detailTile: {
    flexGrow: 1,
    minWidth: 120,
    backgroundColor: '#101827',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.10)',
  },
  detailTileLabel: {
    color: '#9aa4b2',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  detailTileValue: {
    color: '#fff',
    marginTop: 6,
    fontSize: 18,
    fontWeight: '900',
  },
  sectionLabel: {
    color: '#f5d27a',
    fontWeight: '900',
    letterSpacing: 1,
    textTransform: 'uppercase',
    fontSize: 12,
  },
  detailDescription: {
    color: '#d5dbe4',
    lineHeight: 22,
  },
  agentCard: {
    backgroundColor: '#101827',
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.10)',
    gap: 8,
  },
  agentTitle: {
    color: '#f5d27a',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  agentName: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '900',
  },
  agentMeta: {
    color: '#b9c2cf',
    lineHeight: 20,
  },
  photoSection: {
    gap: 10,
  },
  photoSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  photoHint: {
    color: '#9aa4b2',
    fontSize: 12,
  },
  photoStrip: {
    gap: 10,
    paddingVertical: 2,
  },
  photoThumbWrap: {
    width: 92,
    height: 92,
    borderRadius: 18,
    overflow: 'hidden',
  },
  photoThumb: {
    width: '100%',
    height: '100%',
  },
  photoRemove: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#f5d27a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navBar: {
    flexDirection: 'row',
    backgroundColor: '#08111d',
    borderTopWidth: 1,
    borderTopColor: 'rgba(212,175,55,0.12)',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 10,
    borderRadius: 16,
  },
  navItemActive: {
    backgroundColor: '#f5d27a',
  },
  navPressed: {
    opacity: 0.88,
  },
  navText: {
    color: '#9aa4b2',
    fontSize: 11,
    fontWeight: '700',
  },
  navTextActive: {
    color: '#09101b',
    fontWeight: '900',
  },
});
