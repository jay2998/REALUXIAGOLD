import React, { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Image, StyleSheet, ActivityIndicator, Dimensions, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Plus, X, Check, MapPin, DollarSign, Bed, Bath, Square, ChevronRight, ChevronLeft, LocateFixed, Image as ImageIcon, Trash2, Info, LayoutList, Video, Camera } from 'lucide-react-native';
import { WebView } from 'react-native-webview';
import Toast from 'react-native-toast-message';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { postFormData, putFormData, getJson } from '../lib/api';
import { useAuth } from '../context/AuthContext';

const GOLD = '#d4af37';

const InputRow = ({ icon: Icon, label, value, onChangeText, placeholder, keyboardType = 'default', multiline = false, numberOfLines = 1, style }) => (
  <View style={styles.inputGroup}>
    <Text style={styles.inputLabel}>{label}</Text>
    <View style={[styles.inputWrap, multiline && { height: Math.max(100, numberOfLines * 24) }, style]}>
      {Icon && <Icon size={16} color="#64748b" style={{ marginRight: 10 }} />}
      <TextInput
        style={[styles.input, multiline && { textAlignVertical: 'top', height: '100%', paddingTop: 12 }]}
        placeholder={placeholder}
        placeholderTextColor="#94a3b8"
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        multiline={multiline}
        numberOfLines={numberOfLines}
      />
    </View>
  </View>
);

const amenitiesList = ['Parking', 'Pool', 'Gym', 'Garden', 'Gas', 'Security', 'Electricity', 'Water'];
const cities = ['Lahore', 'Islamabad', 'Karachi', 'Rawalpindi', 'Gujranwala', 'Faisalabad', 'Multan'];
const categories = ['House', 'Flat', 'Plot', 'Commercial', 'Room'];
const statuses = ['Available', 'Sold', 'Rented'];

const { width } = Dimensions.get('window');

const formatPriceWords = (price) => {
  const num = parseFloat(price);
  if (isNaN(num) || num <= 0) return '';
  if (num >= 10000000) return `${(num / 10000000).toFixed(2)} Crore`;
  if (num >= 100000) return `${(num / 100000).toFixed(2)} Lakh`;
  return num.toLocaleString();
};

export default function PostPropertyScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const editProperty = route.params?.property;
  const { token, user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [currentStep, setCurrentStep] = useState(1);
  const [purpose, setPurpose] = useState(editProperty?.type || 'sale');
  const [form, setForm] = useState({
    title: editProperty?.title || '',
    price: editProperty?.price?.toString() || '',
    category: editProperty?.category || 'House',
    size: editProperty?.size || '',
    city: editProperty?.city || 'Lahore',
    location: editProperty?.location || '',
    address: editProperty?.address || '',
    beds: editProperty?.beds?.toString() || '',
    baths: editProperty?.baths?.toString() || '',
    description: editProperty?.description || '',
    status: editProperty?.status || 'Available',
    isFeatured: editProperty?.isFeatured || false,
  });
  const [selectedAmenities, setSelectedAmenities] = useState(editProperty?.amenities || []);
  const [images, setImages] = useState(editProperty?.images?.map(img => ({ uri: img.url, isRemote: true })) || []);
  const [videos, setVideos] = useState([]);
  const [videoUrl, setVideoUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [mapCoords, setMapCoords] = useState(null);
  const [geocoding, setGeocoding] = useState(false);
  const geoTimer = useRef(null);

  useEffect(() => {
    if (editProperty) {
      navigation.setOptions({ title: 'Edit Listing' });
    }

    if (editProperty?.lat && editProperty?.lng) {
      setMapCoords({ lat: parseFloat(editProperty.lat), lng: parseFloat(editProperty.lng) });
    }
  }, [editProperty]);

  useEffect(() => {
    if (geoTimer.current) clearTimeout(geoTimer.current);
    const query = [form.location, form.city, form.address].filter(Boolean).join(', ');
    if (!query || query.length < 5) {
      setMapCoords(null);
      return;
    }
    geoTimer.current = setTimeout(async () => {
      setGeocoding(true);
      try {
        const data = await getJson(`/geocode?address=${encodeURIComponent(query)}`);
        if (data?.lat && data?.lng) {
          setMapCoords({ lat: parseFloat(data.lat), lng: parseFloat(data.lng) });
        }
      } catch {
        setMapCoords(null);
      } finally {
        setGeocoding(false);
      }
    }, 800);
    return () => { if (geoTimer.current) clearTimeout(geoTimer.current); };
  }, [form.location, form.city, form.address]);

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const getCurrentLocation = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Toast.show({ type: 'error', text1: 'Permission Denied', text2: 'Location access is required.' });
      return;
    }
    const location = await Location.getCurrentPositionAsync({});
    Toast.show({ type: 'info', text1: 'Location Captured', text2: 'Coordinates saved for this listing.' });
    handleChange('lat', location.coords.latitude);
    handleChange('lng', location.coords.longitude);
  };

  const toggleAmenity = (amenity) => {
    setSelectedAmenities(prev =>
      prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity]
    );
  };

  const pickImages = async () => {
    try {
      await ImagePicker.requestMediaLibraryPermissionsAsync();
      const result = await ImagePicker.launchImageLibraryAsync({ allowsMultipleSelection: true });
      if (!result.canceled && result.assets) {
        setImages(prev => [...prev, ...result.assets.filter(a => a.type === 'image' || !a.type)].slice(0, 6));
      }
    } catch (err) {
      Toast.show({ type: 'error', text1: 'Upload Error', text2: String(err?.message || err || 'Could not open gallery.') });
    }
  };

  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const pickVideo = async () => {
    try {
      await ImagePicker.requestMediaLibraryPermissionsAsync();
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['videos'],
        allowsEditing: true,
      });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        setVideos(prev => [...prev, result.assets[0]].slice(0, 3));
      }
    } catch (err) {
      console.log('pickVideo error:', err);
      Toast.show({ type: 'error', text1: 'Gallery Error', text2: String(err?.message || err || '') });
    }
  };

  const addVideoUrl = () => {
    const url = videoUrl.trim();
    if (!url) return;
    setVideos(prev => [...prev, { uri: url, type: 'video/mp4', fileName: 'video_url' }].slice(0, 3));
    setVideoUrl('');
  };

  const removeVideo = (index) => {
    setVideos(prev => prev.filter((_, i) => i !== index));
  };

  const nextStep = () => {
    if (currentStep === 1 && (!form.title.trim() || !form.price)) {
      Toast.show({ type: 'error', text1: 'Required', text2: 'Please fill in title and price.' });
      return;
    }
    if (currentStep === 1 && !form.category) {
      Toast.show({ type: 'error', text1: 'Required', text2: 'Please select a category.' });
      return;
    }
    if (currentStep === 2 && (!form.location.trim() || !form.city)) {
      Toast.show({ type: 'error', text1: 'Required', text2: 'Please fill in location details.' });
      return;
    }
    setCurrentStep(prev => prev + 1);
  };

  const prevStep = () => setCurrentStep(prev => prev - 1);

  const handleSubmit = async () => {
    if (!token) {
      Alert.alert('Sign In Required', 'Please sign in or create an account to list a property.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign In', onPress: () => navigation.navigate('Auth') },
        { text: 'Register', onPress: () => navigation.navigate('Auth') },
      ]);
      return;
    }
    if (!form.title.trim() || !form.price || !form.location.trim()) {
      Toast.show({ type: 'error', text1: 'Missing Info', text2: 'Please provide a Title, Price, and Area.' });
      return;
    }
    if (isNaN(form.price) || Number(form.price) <= 0) {
      Toast.show({ type: 'error', text1: 'Invalid Price', text2: 'Please enter a valid numeric price.' });
      return;
    }
    if (images.length === 0) {
      Toast.show({ type: 'error', text1: 'Photos Required', text2: 'Please upload at least one photo.' });
      return;
    }

    setSubmitting(true);
    try {
      const data = new FormData();
      Object.keys(form).forEach(key => {
        if (form[key]) data.append(key, String(form[key]));
      });
      data.append('type', purpose);
      data.append('amenities', JSON.stringify(selectedAmenities));
      data.append('status', form.status);
      data.append('isFeatured', String(form.isFeatured));

      if (editProperty) {
        const remoteImages = images.filter(img => img.isRemote).map(img => img.uri);
        data.append('keepImages', JSON.stringify(remoteImages));
      }

      images.filter(img => !img.isRemote).forEach((img, idx) => {
        data.append('images', {
          uri: img.uri,
          type: img.type || 'image/jpeg',
          name: img.fileName || `image_${idx}.jpg`,
        });
      });

      const fileVideos = [];
      for (const vid of videos) {
        if (String(vid.uri).startsWith('http')) {
          data.append('videoUrls', vid.uri);
        } else {
          fileVideos.push(vid);
        }
      }
      for (const [idx, vid] of fileVideos.entries()) {
        const uriStr = String(vid.uri || '');
        const ext = uriStr.split('.').pop()?.split('?')[0]?.toLowerCase() || 'mp4';
        const mimeTypes = { mp4: 'video/mp4', mov: 'video/quicktime', m4v: 'video/mp4', avi: 'video/avi', mkv: 'video/x-matroska' };
        const mimeType = vid.type || mimeTypes[ext] || 'video/mp4';

        data.append('videos', {
          uri: vid.uri,
          type: mimeType,
          name: vid.fileName || `video_${idx}.${ext}`,
        });
      }

      if (editProperty) {
        await putFormData(`/properties/${editProperty.id}`, data, token);
        Toast.show({ type: 'success', text1: 'Success', text2: 'Listing updated successfully.' });
      } else {
        await postFormData('/properties', data, token);
        Toast.show({ type: 'success', text1: 'Listing Published!', text2: 'Your property is now live.' });
      }

      navigation.goBack();
    } catch (err) {
      console.error('Submission Error:', err);
      Toast.show({ type: 'error', text1: 'Submission Failed', text2: err.message || 'Please check your connection.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 60 }}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{editProperty ? 'Edit Listing' : 'List Property'}</Text>
        <View style={styles.stepIndicator}>
          {[1, 2, 3].map(s => (
            <View key={s} style={[styles.stepDot, currentStep >= s && styles.stepDotActive]} />
          ))}
        </View>
      </View>

      {/* Step 1: Basic Info */}
      {currentStep === 1 && (
        <View>
          <View style={styles.purposeRow}>
            <TouchableOpacity
              style={[styles.purposeBtn, purpose === 'sale' && styles.purposeBtnActive]}
              onPress={() => setPurpose('sale')}
            >
              <Text style={[styles.purposeText, purpose === 'sale' && styles.purposeTextActive]}>For Sale</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.purposeBtn, purpose === 'rent' && styles.purposeBtnActive]}
              onPress={() => setPurpose('rent')}
            >
              <Text style={[styles.purposeText, purpose === 'rent' && styles.purposeTextActive]}>For Rent</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Basic Information</Text>
            <InputRow label="Property Title" value={form.title} onChangeText={(v) => handleChange('title', v)} placeholder="e.g. Modern 5 Marla House in DHA" />
            <View>
              <InputRow icon={DollarSign} label="Price (PKR)" value={form.price} onChangeText={(v) => handleChange('price', v)} placeholder="e.g. 8500000" keyboardType="numeric" />
              {form.price && (
                <Text style={styles.pricePreview}>{formatPriceWords(form.price)}</Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Listing Status</Text>
              <View style={styles.pickerRow}>
                {statuses.map(s => (
                  <TouchableOpacity
                    key={s}
                    style={[styles.cityChip, form.status === s && styles.cityChipActive]}
                    onPress={() => handleChange('status', s)}
                  >
                    <Text style={[styles.cityChipText, form.status === s && styles.cityChipTextActive]}>{s}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {isAdmin && (
              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: GOLD }]}>Admin Controls</Text>
                <TouchableOpacity
                  style={[styles.cityChip, { alignSelf: 'flex-start' }, form.isFeatured && styles.cityChipActive]}
                  onPress={() => handleChange('isFeatured', !form.isFeatured)}
                >
                  <Text style={[styles.cityChipText, form.isFeatured && styles.cityChipTextActive]}>
                    {form.isFeatured ? '★ Featured' : '☆ Make Featured'}
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            <InputRow icon={Square} label="Area Size" value={form.size} onChangeText={(v) => handleChange('size', v)} placeholder="e.g. 5 Marla, 1 Kanal" />
          </View>

          <TouchableOpacity style={styles.nextBtn} onPress={nextStep}>
            <Text style={styles.nextBtnText}>Next</Text>
            <ChevronRight size={18} color="#030712" />
          </TouchableOpacity>
        </View>
      )}

      {/* Step 2: Location & Features */}
      {currentStep === 2 && (
        <View>
          <View style={styles.section}>
            <View style={styles.rowBetween}>
              <Text style={styles.sectionTitle}>Location</Text>
              <TouchableOpacity onPress={getCurrentLocation} style={styles.locationBtn}>
                <LocateFixed size={14} color={GOLD} />
                <Text style={styles.locationBtnText}>Pin Current</Text>
              </TouchableOpacity>
            </View>
            <InputRow icon={MapPin} label="Society / Area" value={form.location} onChangeText={(v) => handleChange('location', v)} placeholder="e.g. DHA Phase 6" />
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>City</Text>
              <View style={styles.pickerRow}>
                {cities.map(c => (
                  <TouchableOpacity
                    key={c}
                    style={[styles.cityChip, form.city === c && styles.cityChipActive]}
                    onPress={() => handleChange('city', c)}
                  >
                    <Text style={[styles.cityChipText, form.city === c && styles.cityChipTextActive]}>{c}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            <InputRow label="Exact Address" value={form.address} onChangeText={(v) => handleChange('address', v)} placeholder="e.g. Block K, Street 4" />

            <View style={{ marginTop: 8, borderRadius: 12, overflow: 'hidden', height: 180, borderWidth: 1, borderColor: '#e2e8f0' }}>
              {mapCoords ? (
                <WebView
                  originWhitelist={['*']}
                  source={{
                    html: `<!DOCTYPE html>
<html>
<head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.7.1/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.7.1/dist/leaflet.js"></script>
<style>*{margin:0;padding:0}html,body{height:100%}.leaflet-container{height:100%;width:100%}</style>
</head>
<body><div id="map"></div>
<script>
const map = L.map('map').setView([${mapCoords.lat}, ${mapCoords.lng}], 15);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {attribution:'© OpenStreetMap'}).addTo(map);
L.marker([${mapCoords.lat}, ${mapCoords.lng}]).addTo(map).bindPopup('${form.location || form.address || ''}').openPopup();
</script></body></html>`,
                  }}
                  style={{ flex: 1 }}
                  scrollEnabled={false}
                />
              ) : (
                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafc' }}>
                  <MapPin size={24} color="#94a3b8" />
                  <Text style={{ color: '#94a3b8', fontSize: 11, marginTop: 6, textAlign: 'center', paddingHorizontal: 16 }}>
                    {form.location || form.city ? (geocoding ? 'Locating…' : 'Enter detailed address for live map') : 'Fill in city and location'}
                  </Text>
                </View>
              )}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Details</Text>
            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 6 }]}>
                <Text style={styles.inputLabel}>Beds</Text>
                <View style={styles.inputWrap}>
                  <Bed size={16} color="#64748b" style={{ marginRight: 10 }} />
                  <TextInput
                    style={styles.input}
                    placeholder="0"
                    placeholderTextColor="#94a3b8"
                    value={form.beds}
                    onChangeText={(v) => handleChange('beds', v)}
                    keyboardType="numeric"
                  />
                </View>
              </View>
              <View style={[styles.inputGroup, { flex: 1, marginLeft: 6 }]}>
                <Text style={styles.inputLabel}>Baths</Text>
                <View style={styles.inputWrap}>
                  <Bath size={16} color="#64748b" style={{ marginRight: 10 }} />
                  <TextInput
                    style={styles.input}
                    placeholder="0"
                    placeholderTextColor="#94a3b8"
                    value={form.baths}
                    onChangeText={(v) => handleChange('baths', v)}
                    keyboardType="numeric"
                  />
                </View>
              </View>
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Category</Text>
              <View style={styles.pickerRow}>
                {categories.map(c => (
                  <TouchableOpacity
                    key={c}
                    style={[styles.cityChip, form.category === c && styles.cityChipActive]}
                    onPress={() => handleChange('category', c)}
                  >
                    <Text style={[styles.cityChipText, form.category === c && styles.cityChipTextActive]}>{c}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Amenities</Text>
            <View style={styles.amenitiesGrid}>
              {amenitiesList.map(a => (
                <TouchableOpacity
                  key={a}
                  style={[styles.amenityChip, selectedAmenities.includes(a) && styles.amenityChipActive]}
                  onPress={() => toggleAmenity(a)}
                >
                  {selectedAmenities.includes(a) && <Check size={12} color={GOLD} style={{ marginRight: 4 }} />}
                  <Text style={[styles.amenityText, selectedAmenities.includes(a) && styles.amenityTextActive]}>{a}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <InputRow label="Details" value={form.description} onChangeText={(v) => handleChange('description', v)} placeholder="Describe your property..." multiline numberOfLines={4} />
          </View>

          <View style={styles.footerNav}>
            <TouchableOpacity style={styles.backBtn} onPress={prevStep}>
              <ChevronLeft size={18} color="#64748b" />
              <Text style={styles.backBtnText}>Back</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.nextBtn} onPress={nextStep}>
              <Text style={styles.nextBtnText}>Media</Text>
              <ChevronRight size={18} color="#030712" />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Step 3: Media & Submit */}
      {currentStep === 3 && (
        <View>
          {/* Photos */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Photos ({images.length}/6)</Text>
            <Text style={styles.sectionHint}>Add clear, well-lit photos to attract buyers.</Text>
            <View style={styles.imagesRow}>
              {images.map((img, idx) => (
                <View key={idx} style={styles.imageThumbWrap}>
                  <Image source={{ uri: img.uri }} style={styles.imageThumb} />
                  <TouchableOpacity style={styles.removeImgBtn} onPress={() => removeImage(idx)}>
                    <X size={14} color="#fff" />
                  </TouchableOpacity>
                </View>
              ))}
              {images.length < 6 && (
                <TouchableOpacity style={styles.addImgBtn} onPress={pickImages}>
                  <Camera size={24} color="#64748b" />
                  <Text style={styles.addImgText}>Add Photo</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Videos */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Videos ({videos.length}/3)</Text>
            <Text style={styles.sectionHint}>Add a walkthrough video from your device or paste a link.</Text>
            <View style={styles.imagesRow}>
              {videos.map((vid, idx) => (
                <View key={idx} style={styles.videoThumbWrap}>
                  <Video size={28} color={GOLD} />
                  <Text style={styles.videoLabel} numberOfLines={1}>Video {idx + 1}</Text>
                  <TouchableOpacity style={styles.removeImgBtn} onPress={() => removeVideo(idx)}>
                    <X size={14} color="#fff" />
                  </TouchableOpacity>
                </View>
              ))}
              {videos.length < 3 && (
                <TouchableOpacity style={styles.addImgBtn} onPress={pickVideo}>
                  <Video size={24} color="#64748b" />
                  <Text style={styles.addImgText}>Browse Files</Text>
                </TouchableOpacity>
              )}
            </View>
            {videos.length < 3 && (
              <View style={[styles.inputWrap, { marginTop: 12 }]}>
                <TextInput
                  style={styles.input}
                  placeholder="Or paste a video URL (YouTube, Drive, etc.)"
                  placeholderTextColor="#94a3b8"
                  value={videoUrl}
                  onChangeText={setVideoUrl}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <TouchableOpacity onPress={addVideoUrl} style={styles.urlAddBtn}>
                  <Text style={styles.urlAddBtnText}>Add</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Submit */}
          <View style={styles.section}>
            <TouchableOpacity
              style={[styles.submitBtn, submitting && { opacity: 0.6 }]}
              onPress={handleSubmit}
              disabled={submitting}
            >
              <Text style={styles.submitBtnText}>
                {submitting ? 'Publishing...' : editProperty ? 'Update Listing' : 'Publish Listing'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.footerNav}>
            <TouchableOpacity style={styles.backBtn} onPress={prevStep}>
              <ChevronLeft size={18} color="#64748b" />
              <Text style={styles.backBtnText}>Back</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  header: { padding: 16, paddingTop: 8, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  headerTitle: { color: '#0f172a', fontSize: 22, fontWeight: '800' },
  stepIndicator: { flexDirection: 'row', justifyContent: 'center', marginTop: 16, marginBottom: 8 },
  stepDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#e2e8f0', marginHorizontal: 4 },
  stepDotActive: { backgroundColor: GOLD, width: 24 },

  purposeRow: { flexDirection: 'row', marginHorizontal: 16, marginTop: 16, marginBottom: 16, backgroundColor: '#f8fafc', borderRadius: 12, padding: 4, borderWidth: 1, borderColor: '#e2e8f0' },
  purposeBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  purposeBtnActive: { backgroundColor: GOLD },
  purposeText: { color: '#64748b', fontSize: 13, fontWeight: '700' },
  purposeTextActive: { color: '#030712' },

  section: { paddingHorizontal: 16, marginBottom: 24 },
  sectionTitle: { color: '#0f172a', fontSize: 16, fontWeight: '700', marginBottom: 12 },
  sectionHint: { color: '#64748b', fontSize: 12, marginTop: -8, marginBottom: 12 },

  inputGroup: { marginBottom: 12 },
  inputLabel: { color: '#475569', fontSize: 12, fontWeight: '600', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8fafc', borderRadius: 12, paddingHorizontal: 14, borderWidth: 1, borderColor: '#e2e8f0', minHeight: 48 },
  input: { flex: 1, color: '#0f172a', fontSize: 14 },
  pricePreview: { color: GOLD, fontSize: 11, fontWeight: '700', marginLeft: 16, marginTop: 4 },

  row: { flexDirection: 'row' },
  pickerRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cityChip: { backgroundColor: '#f8fafc', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6, borderWidth: 1, borderColor: '#e2e8f0' },
  cityChipActive: { backgroundColor: GOLD, borderColor: GOLD },
  cityChipText: { color: '#475569', fontSize: 12, fontWeight: '600' },
  cityChipTextActive: { color: '#030712' },

  amenitiesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  amenityChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8fafc', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1, borderColor: '#e2e8f0' },
  amenityChipActive: { borderColor: GOLD, backgroundColor: 'rgba(212,175,55,0.1)' },
  amenityText: { color: '#475569', fontSize: 12, fontWeight: '600' },
  amenityTextActive: { color: GOLD },

  imagesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  imageThumbWrap: { width: (width - 56) / 3, height: (width - 56) / 3, borderRadius: 16, overflow: 'hidden', position: 'relative', borderWidth: 1, borderColor: '#e2e8f0' },
  imageThumb: { width: '100%', height: '100%' },
  removeImgBtn: { position: 'absolute', top: 4, right: 4, width: 22, height: 22, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  addImgBtn: { width: (width - 56) / 3, height: (width - 56) / 3, borderRadius: 16, backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e2e8f0', borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  addImgText: { color: '#64748b', fontSize: 10, fontWeight: '600', marginTop: 4 },

  videoThumbWrap: { width: (width - 56) / 3, height: (width - 56) / 3, borderRadius: 16, borderWidth: 1, borderColor: '#e2e8f0', backgroundColor: '#f8fafc', alignItems: 'center', justifyContent: 'center', position: 'relative' },
  videoLabel: { color: '#0f172a', fontSize: 11, fontWeight: '600', marginTop: 4 },

  footerNav: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 20 },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  backBtnText: { color: '#64748b', fontSize: 15, fontWeight: '600' },
  nextBtn: { backgroundColor: GOLD, paddingHorizontal: 24, paddingVertical: 14, borderRadius: 14, flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-end', shadowColor: GOLD, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6 },
  nextBtnText: { color: '#030712', fontSize: 15, fontWeight: '800' },

  submitBtn: { backgroundColor: GOLD, paddingVertical: 16, borderRadius: 14, alignItems: 'center', shadowColor: GOLD, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6 },
  submitBtnText: { color: '#030712', fontSize: 16, fontWeight: '800' },

  locationBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(212,175,55,0.1)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  locationBtnText: { color: GOLD, fontSize: 12, fontWeight: '700' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  urlAddBtn: { backgroundColor: GOLD, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, marginLeft: 8 },
  urlAddBtnText: { color: '#030712', fontSize: 13, fontWeight: '700' },
});
