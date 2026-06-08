import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, Linking, StyleSheet, Dimensions, ActivityIndicator, TextInput, Alert } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { MapPin, Bed, Bath, Square, Phone, MessageCircle, ShieldCheck, Calendar, Send } from 'lucide-react-native';
import { getJson, postJson, formatPrice, getWhatsAppLink } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import Toast from 'react-native-toast-message';
import { useTheme } from '../context/ThemeContext';

const GOLD = '#d4af37';

const { width } = Dimensions.get('window');

export default function PropertyDetailsScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { colors } = useTheme();
  const { token } = useAuth();
  const GOLD = colors?.gold || '#d4af37';

  const { propertyId } = route.params || {};
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [enquiryMsg, setEnquiryMsg] = useState('');
  const [enquirySending, setEnquirySending] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const response = await getJson(`/properties/${propertyId}`);
        setProperty(response);
      } catch (err) {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Could not load property details.'
        });
        setProperty(null);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [propertyId]);

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors?.bg }]}>
        <View style={{ padding: 16 }}>
          <View style={{ height: 250, backgroundColor: colors?.card, borderRadius: 16 }} />
          <View style={{ height: 24, backgroundColor: colors?.card, borderRadius: 4, width: '70%', marginTop: 16 }} />
          <View style={{ height: 16, backgroundColor: colors?.card, borderRadius: 4, width: '50%', marginTop: 8 }} />
        </View>
      </View>
    );
  }

  if (!property) {
    return (
      <View style={[styles.container, { backgroundColor: colors?.bg, justifyContent: 'center', alignItems: 'center', padding: 24 }]}>
        <Text style={{ color: colors?.text, fontSize: 18, fontWeight: '700', marginBottom: 8 }}>Property Not Found</Text>
        <Text style={{ color: colors?.muted, fontSize: 14, textAlign: 'center' }}>This property may have been removed or does not exist.</Text>
      </View>
    );
  }

  const images = property.images?.length > 0 
    ? property.images.map(i => i.url) 
    : [property.image || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80'];

  const agent = property.agent || {};
  const waLink = getWhatsAppLink(agent.phone, `Hi ${agent.name}, I am interested in your property: ${property.title}`);

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors?.bg }]}>
      {/* Image Gallery */}
      <View style={styles.imageContainer}>
        <Image source={{ uri: images[selectedImage] }} style={styles.mainImage} resizeMode="cover" />
        <View style={styles.typeOverlay}>
          <Text style={styles.typeText}>For {property.type === 'sale' ? 'Sale' : 'Rent'}</Text>
        </View>
        {images.length > 1 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.thumbnailStrip}>
            {images.map((img, idx) => (
              <TouchableOpacity key={idx} onPress={() => setSelectedImage(idx)} style={[styles.thumb, selectedImage === idx && styles.thumbActive]}>
                <Image source={{ uri: img }} style={styles.thumbImage} resizeMode="cover" />
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </View>

      {/* Details */}
      <View style={[styles.details, { backgroundColor: colors?.bg }]}>
        <Text style={[styles.price, { color: GOLD }]}>{formatPrice(property.price)}</Text>
        <Text style={[styles.title, { color: colors?.text }]}>{property.title}</Text>
        <View style={styles.locationRow}>
          <MapPin size={14} color={GOLD} />
          <Text style={[styles.locationText, { color: colors?.muted }]}>{property.location}, {property.city}</Text>
        </View>
        {property.address && (
          <Text style={[styles.address, { color: colors?.muted }]}>{property.address}</Text>
        )}

        {/* Specs */}
        <View style={styles.specsRow}>
          <View style={[styles.specBox, { backgroundColor: colors?.card, borderColor: colors?.border }]}>
            <Bed size={20} color={GOLD} />
            <Text style={[styles.specValue, { color: colors?.text }]}>{property.beds}</Text>
            <Text style={[styles.specLabel, { color: colors?.muted }]}>Beds</Text>
          </View>
          <View style={[styles.specBox, { backgroundColor: colors?.card, borderColor: colors?.border }]}>
            <Bath size={20} color={GOLD} />
            <Text style={[styles.specValue, { color: colors?.text }]}>{property.baths}</Text>
            <Text style={[styles.specLabel, { color: colors?.muted }]}>Baths</Text>
          </View>
          <View style={[styles.specBox, { backgroundColor: colors?.card, borderColor: colors?.border }]}>
            <Square size={20} color={GOLD} />
            <Text style={[styles.specValue, { color: colors?.text }]}>{property.size || '-'}</Text>
            <Text style={[styles.specLabel, { color: colors?.muted }]}>Area</Text>
          </View>
          <View style={[styles.specBox, { backgroundColor: colors?.card, borderColor: colors?.border }]}>
            <Calendar size={20} color={GOLD} />
            <Text style={[styles.specValue, { color: colors?.text }]}>{new Date(property.createdAt).toLocaleDateString()}</Text>
            <Text style={[styles.specLabel, { color: colors?.muted }]}>Listed</Text>
          </View>
        </View>

        {/* Amenities */}
        {property.amenities?.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors?.text }]}>Amenities</Text>
            <View style={styles.amenitiesRow}>
              {property.amenities.map(a => (
                <View key={a} style={[styles.amenityChip, { backgroundColor: colors?.card, borderColor: colors?.border }]}>
                  <Text style={[styles.amenityText, { color: colors?.muted }]}>{a}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Description */}
        {property.description && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.description}>{property.description}</Text>
          </View>
        )}

        {/* Agent Card */}
        <View style={styles.agentCard}>
          <View style={styles.agentHeader}>
            <View style={styles.agentAvatar}>
              <Text style={styles.agentAvatarText}>{agent.name ? agent.name.charAt(0).toUpperCase() : 'A'}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={styles.agentName}>{agent.name || 'Unknown Agent'}</Text>
                <ShieldCheck size={14} color={GOLD} />
              </View>
              <Text style={styles.agentRole}>{agent.role === 'agent' ? 'Verified Agent' : 'Member'}</Text>
            </View>
          </View>
          {agent.phone && (
            <View style={{ marginTop: 12, gap: 8 }}>
              <TouchableOpacity style={styles.callBtn} onPress={() => Linking.openURL(`tel:${agent.phone}`)}>
                <Phone size={16} color="#fff" />
                <Text style={styles.callBtnText}>Call Agent</Text>
              </TouchableOpacity>
              {waLink && (
                <TouchableOpacity style={styles.waBtn} onPress={() => Linking.openURL(waLink)}>
                  <MessageCircle size={16} color="#fff" />
                  <Text style={styles.waBtnText}>WhatsApp</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

        {/* Enquiry Form */}
        <View style={styles.enquiryCard}>
          <Text style={[styles.sectionTitle, { color: colors?.text || '#0f172a' }]}>Send Enquiry</Text>
          <View style={styles.enquiryInputWrap}>
            <TextInput
              style={styles.enquiryInput}
              placeholder="I'm interested in this property..."
              placeholderTextColor="#94a3b8"
              value={enquiryMsg}
              onChangeText={setEnquiryMsg}
              multiline
              numberOfLines={3}
            />
          </View>
          <TouchableOpacity
            style={[styles.enquiryBtn, enquirySending && { opacity: 0.6 }]}
            onPress={() => {
              if (!enquiryMsg.trim()) {
                Toast.show({ type: 'error', text1: 'Message Required', text2: 'Please enter your enquiry message.' });
                return;
              }
              if (!token) {
                Alert.alert('Sign In Required', 'Please sign in or create an account to send an enquiry.', [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Sign In', onPress: () => navigation.navigate('Auth') },
                  { text: 'Register', onPress: () => navigation.navigate('Auth', { mode: 'register' }) },
                ]);
                return;
              }
              (async () => {
                setEnquirySending(true);
                try {
                  await postJson('/contact-requests', { propertyId, message: enquiryMsg }, token);
                  Alert.alert('Enquiry Sent', 'Your enquiry has been sent to the agent.', [
                    { text: 'OK', onPress: () => setEnquiryMsg('') }
                  ]);
                } catch (err) {
                  Toast.show({ type: 'error', text1: 'Failed', text2: err.message || 'Could not send enquiry.' });
                } finally {
                  setEnquirySending(false);
                }
              })();
            }}
            disabled={enquirySending}
          >
            <Send size={16} color="#030712" />
            <Text style={styles.enquiryBtnText}>Send Enquiry</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  imageContainer: { position: 'relative' },
  mainImage: { width, height: 300 },
  typeOverlay: { position: 'absolute', top: 16, left: 16, backgroundColor: GOLD, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, borderWidth: 1, borderColor: GOLD },
  typeText: { color: '#fff', fontSize: 11, fontWeight: '800', textTransform: 'uppercase' },
  thumbnailStrip: { position: 'absolute', bottom: 12, left: 12, right: 0 },
  thumb: { width: 60, height: 60, borderRadius: 8, marginRight: 8, borderWidth: 2, borderColor: 'transparent', overflow: 'hidden' },
  thumbActive: { borderColor: GOLD },
  thumbImage: { width: '100%', height: '100%' },
  details: { padding: 16 },
  price: { color: GOLD, fontSize: 24, fontWeight: '800', marginBottom: 6 },
  title: { color: '#0f172a', fontSize: 20, fontWeight: '700', marginBottom: 6 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  locationText: { color: '#475569', fontSize: 14 },
  address: { color: '#475569', fontSize: 13, marginBottom: 12 },
  specsRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 16 },
  specBox: { backgroundColor: '#ffffff', borderRadius: 12, padding: 12, alignItems: 'center', width: '23%', borderWidth: 1, borderColor: '#e2e8f0' },
  specValue: { color: '#0f172a', fontSize: 13, fontWeight: '700', marginTop: 6 },
  specLabel: { color: '#475569', fontSize: 10, marginTop: 2 },
  section: { marginTop: 16 },
  sectionTitle: { color: '#0f172a', fontSize: 16, fontWeight: '700', marginBottom: 10 },
  description: { color: '#475569', fontSize: 14, lineHeight: 22 },
  amenitiesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  amenityChip: { backgroundColor: '#ffffff', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6, borderWidth: 1, borderColor: '#e2e8f0' },
  amenityText: { color: '#475569', fontSize: 12, fontWeight: '600' },
  agentCard: { backgroundColor: '#ffffff', borderRadius: 16, padding: 16, marginTop: 20, borderWidth: 1, borderColor: '#e2e8f0' },
  agentHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  agentAvatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: GOLD, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: GOLD },
  agentAvatarText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  agentName: { color: '#0f172a', fontSize: 16, fontWeight: '700' },
  agentRole: { color: '#475569', fontSize: 12, marginTop: 2 },
  callBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: GOLD, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: GOLD },
  callBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  waBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#22c55e', padding: 12, borderRadius: 12 },
  waBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  enquiryCard: { backgroundColor: '#ffffff', borderRadius: 16, padding: 16, marginTop: 16, borderWidth: 1, borderColor: '#e2e8f0' },
  enquiryInputWrap: { backgroundColor: '#f8fafc', borderRadius: 12, paddingHorizontal: 14, borderWidth: 1, borderColor: '#e2e8f0', marginTop: 8 },
  enquiryInput: { color: '#0f172a', fontSize: 14, minHeight: 80, textAlignVertical: 'top', paddingTop: 12 },
  enquiryBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: GOLD, padding: 12, borderRadius: 12, marginTop: 12 },
  enquiryBtnText: { color: '#030712', fontSize: 14, fontWeight: '700' },
});
