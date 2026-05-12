import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Image, StyleSheet, ActivityIndicator, Dimensions } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Plus, X, Check, MapPin, DollarSign, Bed, Bath, Square, ChevronRight, ChevronLeft, LocateFixed, Image as ImageIcon, Trash2, Info, LayoutList } from 'lucide-react-native';
import Toast from 'react-native-toast-message';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { postFormData, putFormData } from '../lib/api';
import { useAuth } from '../context/AuthContext';

const GOLD = '#d4af37';
const ROYAL_BLUE = '#1e3a8a';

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
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    if (editProperty) {
      navigation.setOptions({ title: 'Edit Listing' });
    }
  }, [editProperty]);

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
    // In a real app, you'd reverse-geocode this. For now, we notify the user.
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
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
    });
    if (!result.canceled && result.assets) {
      setImages(prev => [...prev, ...result.assets].slice(0, 6));
    }
  };

  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const nextStep = () => {
    if (currentStep === 1 && (!form.title.trim() || !form.price)) {
      Toast.show({ type: 'error', text1: 'Required', text2: 'Please fill in title and price.' });
      return;
    }
    setCurrentStep(prev => prev + 1);
  };

  const prevStep = () => setCurrentStep(prev => prev - 1);

  const handleSubmit = async () => {
    // 1. Basic Validation for required fields
    if (!form.title.trim() || !form.price || !form.location.trim()) {
      Toast.show({ type: 'error', text1: 'Missing Info', text2: 'Please provide a Title, Price, and Area.' });
      return;
    }

    // 2. Numeric Validation for Price
    if (isNaN(form.price) || Number(form.price) <= 0) {
      Toast.show({ type: 'error', text1: 'Invalid Price', text2: 'Please enter a valid numeric price.' });
      return;
    }

    // 3. Image Validation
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
        // Identify existing images to keep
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

  const InputRow = ({ icon: Icon, label, field, placeholder, keyboardType = 'default', multiline = false, numberOfLines = 1, style }) => (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>
      <View style={[styles.inputWrap, multiline && { height: Math.max(100, numberOfLines * 24) }, style]}>
        {Icon && <Icon size={16} color="#64748b" style={{ marginRight: 10 }} />}
        <TextInput
          style={[styles.input, multiline && { textAlignVertical: 'top', height: '100%', paddingTop: 12 }]}
          placeholder={placeholder}
          placeholderTextColor="#475569"
          value={form[field]}
          onChangeText={(v) => handleChange(field, v)}
          keyboardType={keyboardType}
          multiline={multiline}
          numberOfLines={numberOfLines}
        />
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{editProperty ? 'Edit Listing' : 'List Property'}</Text>
          <View style={styles.stepIndicator}>
            {[1, 2, 3].map(s => (
              <View key={s} style={[styles.stepDot, currentStep >= s && styles.stepDotActive]} />
            ))}
          </View>
        </View>

      {currentStep === 1 && (
        <View style={{ animation: 'fade-in' }}>
          {/* Purpose Toggle */}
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

      {/* Basic Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Basic Information</Text>
        <InputRow label="Property Title" field="title" placeholder="e.g. Modern 5 Marla House in DHA" />
        <Text style={{ color: '#64748b', fontSize: 10, marginLeft: 16, marginTop: -8, marginBottom: 8 }}>Keep it descriptive but concise (max 50 chars recommended).</Text>
        <View>
           <InputRow icon={DollarSign} label="Price (PKR)" field="price" placeholder="e.g. 8500000" keyboardType="numeric" />
           <Text style={{ color: GOLD, fontSize: 11, fontWeight: '700', marginLeft: 16, marginTop: -8, marginBottom: 8 }}>{formatPriceWords(form.price)}</Text>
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
            <Text style={[styles.inputLabel, { color: GOLD }]}>Admin Exclusive Controls</Text>
            <TouchableOpacity
              style={[styles.cityChip, { width: '100%', alignItems: 'center' }, form.isFeatured && styles.cityChipActive]}
              onPress={() => handleChange('isFeatured', !form.isFeatured)}
            >
              <Text style={[styles.cityChipText, { fontSize: 13 }, form.isFeatured && styles.cityChipTextActive]}>
                {form.isFeatured ? '★ Featured Listing' : '☆ Promote to Home'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
        <InputRow icon={Square} label="Area Size" field="size" placeholder="e.g. 5 Marla, 1 Kanal" />
      </View>
        </View>
      )}

      {currentStep === 2 && (
        <View>
          {/* Location */}
      <View style={styles.section}>
        <View style={styles.rowBetween}>
          <Text style={styles.sectionTitle}>Location Details</Text>
          <TouchableOpacity onPress={getCurrentLocation} style={styles.locationBtn}>
            <LocateFixed size={14} color={GOLD} />
            <Text style={styles.locationBtnText}>Pin Current</Text>
          </TouchableOpacity>
        </View>
        
        <InputRow icon={MapPin} label="Society / Area" field="location" placeholder="e.g. DHA Phase 6" />
        
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Select City</Text>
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
        
        <InputRow label="Exact Address" field="address" placeholder="e.g. Block K, Street 4" />
      </View>

      {/* Features */}
      <View style={styles.section}>
        <View style={styles.row}>
          <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
            <Text style={styles.inputLabel}>Beds</Text>
            <View style={styles.inputWrap}>
              <Bed size={16} color="#64748b" style={{ marginRight: 10 }} />
              <TextInput
                style={styles.input}
                placeholder="0"
                placeholderTextColor="#475569"
                value={form.beds}
                onChangeText={(v) => handleChange('beds', v)}
                keyboardType="numeric"
              />
            </View>
          </View>
          <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
            <Text style={styles.inputLabel}>Baths</Text>
            <View style={styles.inputWrap}>
              <Bath size={16} color="#64748b" style={{ marginRight: 10 }} />
              <TextInput
                style={styles.input}
                placeholder="0"
                placeholderTextColor="#475569"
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

      {/* Amenities */}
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

      {/* Description */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Description</Text>
        <InputRow label="Details" field="description" placeholder="Describe your property..." multiline numberOfLines={4} />
      </View>

      {/* Images */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Photos ({images.length}/6)</Text>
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
              <Plus size={24} color="#64748b" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Submit */}
      <TouchableOpacity
        style={[styles.submitBtn, submitting && { opacity: 0.6 }]}
        onPress={handleSubmit}
        disabled={submitting}
      >
        <Text style={styles.submitBtnText}>{submitting ? 'Processing...' : editProperty ? 'Update Listing' : 'Publish Listing'}</Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#030712' },
  header: { padding: 16, paddingTop: 8 },
  headerTitle: { color: '#fff', fontSize: 24, fontWeight: '800' },
  headerDesc: { color: '#64748b', fontSize: 13, marginTop: 4 },
  purposeRow: { flexDirection: 'row', marginHorizontal: 16, marginBottom: 16, backgroundColor: '#0f172a', borderRadius: 12, padding: 4 },
  purposeBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  purposeBtnActive: { backgroundColor: ROYAL_BLUE, borderWidth: 1, borderColor: GOLD },
  purposeText: { color: '#64748b', fontSize: 13, fontWeight: '700' },
  purposeTextActive: { color: '#fff' },
  section: { paddingHorizontal: 16, marginBottom: 20 },
  sectionTitle: { color: '#fff', fontSize: 16, fontWeight: '700', marginBottom: 12 },
  inputGroup: { marginBottom: 12 },
  inputLabel: { color: '#94a3b8', fontSize: 12, fontWeight: '600', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0f172a', borderRadius: 12, paddingHorizontal: 14, borderWidth: 1, borderColor: '#1e293b', minHeight: 48 },
  input: { flex: 1, color: '#fff', fontSize: 14 },
  row: { flexDirection: 'row' },
  pickerRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cityChip: { backgroundColor: '#0f172a', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6, borderWidth: 1, borderColor: '#1e293b' },
  cityChipActive: { backgroundColor: ROYAL_BLUE, borderColor: GOLD },
  cityChipText: { color: '#94a3b8', fontSize: 12, fontWeight: '600' },
  cityChipTextActive: { color: '#fff' },
  amenitiesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  amenityChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0f172a', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1, borderColor: '#1e293b' },
  amenityChipActive: { borderColor: GOLD, backgroundColor: 'rgba(212,175,55,0.1)' },
  amenityText: { color: '#94a3b8', fontSize: 12, fontWeight: '600' },
  amenityTextActive: { color: GOLD },
  imagesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  imageThumbWrap: { width: (width - 60) / 3, height: (width - 60) / 3, borderRadius: 16, overflow: 'hidden', position: 'relative', borderWidth: 1, borderColor: '#1e293b' },
  imageThumb: { width: '100%', height: '100%' },
  coverBadge: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(30,58,138,0.9)', paddingVertical: 2, alignItems: 'center' },
  coverText: { color: '#fff', fontSize: 8, fontWeight: '800' },
  removeImgBtn: { position: 'absolute', top: 4, right: 4, width: 22, height: 22, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  addImgBtn: { width: (width - 60) / 3, height: (width - 60) / 3, borderRadius: 16, backgroundColor: '#0f172a', borderWidth: 1, borderColor: '#1e293b', borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  addImgText: { color: '#64748b', fontSize: 10, fontWeight: '600', marginTop: 4 },
  footerNav: { flexDirection: 'row', padding: 20, paddingBottom: 40, backgroundColor: '#030712', borderTopWidth: 1, borderTopColor: '#0f172a', justifyContent: 'space-between', alignItems: 'center' },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  backBtnText: { color: '#94a3b8', fontSize: 16, fontWeight: '600' },
  nextBtn: { backgroundColor: GOLD, paddingHorizontal: 24, paddingVertical: 14, borderRadius: 14, flexDirection: 'row', alignItems: 'center', gap: 6 },
  nextBtnText: { color: '#030712', fontSize: 16, fontWeight: '800' },
  submitBtn: { backgroundColor: GOLD, paddingHorizontal: 40, paddingVertical: 14, borderRadius: 14, minWidth: 120, alignItems: 'center' },
  submitBtnText: { color: '#030712', fontSize: 16, fontWeight: '800' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  locationBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(212,175,55,0.1)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  locationBtnText: { color: GOLD, fontSize: 12, fontWeight: '700' },
});
