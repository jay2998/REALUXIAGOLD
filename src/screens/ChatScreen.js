import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Linking, ScrollView } from 'react-native';
import { Phone, MessageCircle, Mail, Crown, Headphones, ChevronDown, ChevronUp } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';

const GOLD = '#d4af37';

const faqs = [
  {
    q: 'How do I list a property?',
    a: 'Register as an agent, then tap the "List" tab in the bottom bar to add your property with photos, price, and details.',
  },
  {
    q: 'How can I save properties?',
    a: 'Tap the heart icon on any property card or detail page to save it. View all saved properties from the Find tab.',
  },
  {
    q: 'Is there a fee to use Realuxia Gold?',
    a: 'Browsing and contacting agents is completely free. Agents may have listing fees — contact us for details.',
  },
  {
    q: 'How do I contact an agent?',
    a: 'Use the WhatsApp or Call buttons on the property details page to connect with the listing agent directly.',
  },
  {
    q: 'Are the listings verified?',
    a: 'Yes, every property is manually verified to ensure authentic details, real photos, and accurate pricing.',
  },
];

const contacts = [
  {
    icon: MessageCircle,
    label: 'WhatsApp',
    value: '+92 300 1234567',
    action: 'wa.me/923001234567',
    color: '#25D366',
    bgColor: '#e8f5e9',
  },
  {
    icon: Phone,
    label: 'Call Us',
    value: '+92 300 1234567',
    action: 'tel:+923001234567',
    color: '#d4af37',
    bgColor: '#fff8e1',
  },
  {
    icon: Mail,
    label: 'Email',
    value: 'support@realuxiagold.com',
    action: 'mailto:support@realuxiagold.com',
    color: '#6366f1',
    bgColor: '#eef2ff',
  },
];

export default function SupportScreen() {
  const { colors } = useTheme();
  const TEXT = colors?.text || '#0f172a';
  const MUTED = colors?.muted || '#64748b';
  const [openFaq, setOpenFaq] = useState(null);

  const handleContact = (action) => {
    const url = action.startsWith('wa.me') ? `https://${action}` : action;
    Linking.openURL(url).catch(() => {});
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors?.bg || '#ffffff' }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logoWrap}>
          <Crown size={28} color="#ffffff" />
        </View>
        <Text style={styles.brand}>
          <Text style={{ color: TEXT }}>REALUXIA</Text>
          <Text style={{ color: GOLD }}>GOLD</Text>
        </Text>
      </View>
      <View style={styles.titleSection}>
        <View style={styles.iconCircle}>
          <Headphones size={28} color={GOLD} />
        </View>
        <Text style={[styles.title, { color: TEXT }]}>Get in Touch</Text>
        <Text style={[styles.subtitle, { color: MUTED }]}>
          Have a question or need help? We are here for you.
        </Text>
      </View>

      {/* Contact Cards */}
      <View style={styles.contactList}>
        {contacts.map((item, i) => (
          <TouchableOpacity
            key={i}
            style={[styles.contactCard, { backgroundColor: colors?.card || '#ffffff', borderColor: colors?.border || '#e2e8f0' }]}
            onPress={() => handleContact(item.action)}
            activeOpacity={0.7}
          >
            <View style={[styles.contactIcon, { backgroundColor: item.bgColor }]}>
              <item.icon size={22} color={item.color} />
            </View>
            <View style={styles.contactInfo}>
              <Text style={[styles.contactLabel, { color: TEXT }]}>{item.label}</Text>
              <Text style={[styles.contactValue, { color: MUTED }]}>{item.value}</Text>
            </View>
            <View style={[styles.actionBadge, { backgroundColor: GOLD }]}>
              <MessageCircle size={14} color="#030712" />
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Info Box */}
      <View style={[styles.infoBox, { backgroundColor: 'rgba(212,175,55,0.06)', borderColor: 'rgba(212,175,55,0.2)' }]}>
        <Text style={[styles.infoTitle, { color: TEXT }]}>Response Time</Text>
        <Text style={[styles.infoDesc, { color: MUTED }]}>
          We typically respond within 30 minutes during business hours (9 AM - 9 PM). For urgent matters, please call us directly.
        </Text>
      </View>

      {/* FAQs */}
      <View style={styles.faqSection}>
        <View style={styles.faqHeader}>
          <Text style={[styles.faqSectionTitle, { color: TEXT }]}>FAQs</Text>
          <Text style={[styles.faqSectionSub, { color: MUTED }]}>Quick answers to common questions</Text>
        </View>
        {faqs.map((faq, i) => {
          const isOpen = openFaq === i;
          return (
            <TouchableOpacity
              key={i}
              style={[styles.faqItem, { borderColor: colors?.border || '#e2e8f0' }]}
              onPress={() => setOpenFaq(isOpen ? null : i)}
              activeOpacity={0.7}
            >
              <View style={styles.faqQuestion}>
                <Text style={[styles.faqQText, { color: TEXT }]}>{faq.q}</Text>
                {isOpen ? <ChevronUp size={16} color={MUTED} /> : <ChevronDown size={16} color={MUTED} />}
              </View>
              {isOpen && (
                <Text style={[styles.faqAnswer, { color: MUTED }]}>{faq.a}</Text>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { alignItems: 'center', paddingTop: 32, paddingBottom: 8 },
  logoWrap: { width: 52, height: 52, borderRadius: 14, backgroundColor: GOLD, alignItems: 'center', justifyContent: 'center', marginBottom: 8, borderWidth: 2, borderColor: GOLD },
  brand: { fontSize: 18, fontWeight: '800', letterSpacing: 1 },
  titleSection: { alignItems: 'center', paddingHorizontal: 32, paddingTop: 12, paddingBottom: 24 },
  iconCircle: { width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(212,175,55,0.1)', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  title: { fontSize: 24, fontWeight: '800', textAlign: 'center' },
  subtitle: { fontSize: 14, textAlign: 'center', marginTop: 8, lineHeight: 20, paddingHorizontal: 16 },
  contactList: { paddingHorizontal: 20, gap: 12 },
  contactCard: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 16, borderWidth: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 },
  contactIcon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  contactInfo: { flex: 1, marginLeft: 14 },
  contactLabel: { fontSize: 15, fontWeight: '700' },
  contactValue: { fontSize: 12, marginTop: 2 },
  actionBadge: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  infoBox: { margin: 20, padding: 20, borderRadius: 16, borderWidth: 1 },
  infoTitle: { fontSize: 15, fontWeight: '700', marginBottom: 6 },
  infoDesc: { fontSize: 13, lineHeight: 20 },
  faqSection: { paddingHorizontal: 20, paddingTop: 24 },
  faqHeader: { marginBottom: 16 },
  faqSectionTitle: { fontSize: 18, fontWeight: '800' },
  faqSectionSub: { fontSize: 13, marginTop: 4 },
  faqItem: { borderBottomWidth: 1, paddingVertical: 14 },
  faqQuestion: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  faqQText: { fontSize: 14, fontWeight: '600', flex: 1, marginRight: 12 },
  faqAnswer: { fontSize: 13, lineHeight: 20, marginTop: 10, paddingRight: 24 },
});
