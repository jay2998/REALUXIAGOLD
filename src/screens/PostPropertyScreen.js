import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Image, Alert, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Plus, X, Check, MapPin, DollarSign, Bed, Bath, Square } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { postFormData } from '../lib/api';
import { useAuth } from '../context/AuthContext';

const GOLD = '#d4af37';
const ROYAL_BLUE = '#1e3a8a';

const amenitiesList = ['Parking', 'Pool', 'Gym', 'Garden', 'Gas', 'Security', 'Electricity', 'Water'];
const cities = ['Lahore', 'Islamabad', 'Karachi', 'Rawalpindi', 'Gujranwala', 'Faisalabad', 'Multan'];
const categories = ['House', 'Flat', 'Plot', 'Commercial', 'Room'];

export default function PostPropertyScreen() {
  const navigation = useNavigation();
  const { token } = useAuth();
  const [purpose, setPurpose] = useState('sale');
  const [form, setForm] = useState({
    title: '',
    price: '',
    category: 'House',
    size: '',
    city: 'Lahore',
    location: '',
    address: '',
    beds: '',
    baths: '',
    description: '',
  });
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [images, setImages] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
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

  const handleSubmit = async () => {
    if (!form.title || !form.price || !form.location) {
      Alert.alert('Missing Info', 'Please fill title, price and location.');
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

      images.forEach((img, idx) => {
        data.append('images', {
          uri: img.uri,
          type: img.type || 'image/jpeg',
          name: img.fileName || `image_${idx}.jpg`,
        });
      });

      await postFormData('/properties', data, token);
      Alert.alert('Success', 'Property posted successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to post property');
    } finally {
      setSubmitting(false);
    }
  };

  const InputRow = ({ icon: Icon, label, field, placeholder, keyboardType = 'default', multiline = false, numberOfLines = 1 }) => (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>
      <View style={[styles.inputWrap, multiline && { height: numberOfLines * 24 + 24 }]}>
        {Icon && <Icon size={16} color="#64748b" style={{ marginRight: 10 }} />}
        <TextInput
          style={[styles.input, multiline && { textAlignVertical: 'top', paddingTop: 12 }]}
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
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>List Your Property</Text>
        <Text style={styles.headerDesc}>Fill in the details to showcase your property</Text>
      </View>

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
        <InputRow icon={DollarSign} label="Price (PKR)" field="price" placeholder="e.g. 8500000" keyboardType="numeric" />
        <InputRow icon={Square} label="Area Size" field="size" placeholder="e.g. 5 Marla, 1 Kanal" />
      </View>

      {/* Location */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Location</Text>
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
        <InputRow icon={MapPin} label="Society / Area" field="location" placeholder="e.g. DHA Phase 6" />
        <InputRow label="Exact Address" field="address" placeholder="e.g. Block K, Street 4, Plot 45" />
      </View>

      {/* Features */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Features</Text>
        <View style={styles.row}>
          <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
            <Text style={styles.inputLabel}>Bedrooms</Text>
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
            <Text style={styles.inputLabel}>Bathrooms</Text>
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
        <Text style={styles.submitBtnText}>{submitting ? 'Publishing...' : 'Publish Listing'}</Text>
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
  imageThumbWrap: { width: 80, height: 80, borderRadius: 12, overflow: 'hidden', position: 'relative' },
  imageThumb: { width: '100%', height: '100%' },
  removeImgBtn: { position: 'absolute', top: 4, right: 4, width: 22, height: 22, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  addImgBtn: { width: 80, height: 80, borderRadius: 12, backgroundColor: '#0f172a', borderWidth: 1, borderColor: '#1e293b', borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  submitBtn: { backgroundColor: ROYAL_BLUE, marginHorizontal: 16, padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 8, borderWidth: 1, borderColor: GOLD },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});

