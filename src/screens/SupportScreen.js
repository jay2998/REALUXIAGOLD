import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { HelpCircle, ChevronDown, ChevronUp, Mail, Phone, MessageSquare } from 'lucide-react-native';
import { getWhatsAppLink } from '../lib/api';

const GOLD = '#d4af37';

const faqs = [
  { q: "How do I list my property?", a: "Register as an Agent, then go to the 'List' tab to add your property details and photos." },
  { q: "Is it free to use?", a: "Browsing is free. Listing is free for verified agents, though featured spots are premium." },
  { q: "How to contact an agent?", a: "Open any property and use the Call or WhatsApp buttons to reach the agent directly." }
];

export default function SupportScreen() {
  const [openIdx, setOpenIdx] = useState(null);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 20 }}>
      <Text style={styles.title}>Support & FAQ</Text>
      <Text style={styles.subtitle}>Need help with Realuxia Gold?</Text>

      <View style={styles.contactGrid}>
        <TouchableOpacity style={styles.contactCard} onPress={() => Linking.openURL('mailto:support@realuxiagold.com')}>
          <Mail color={GOLD} size={24} />
          <Text style={styles.contactLabel}>Email Us</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.contactCard} onPress={() => Linking.openURL(getWhatsAppLink('03091566664'))}>
          <MessageSquare color="#22c55e" size={24} />
          <Text style={styles.contactLabel}>WhatsApp</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.contactCard} onPress={() => Linking.openURL('tel:03091566664')}>
          <Phone color="#3b82f6" size={24} />
          <Text style={styles.contactLabel}>Call Support</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
      {faqs.map((faq, i) => (
        <View key={i} style={styles.faqBox}>
          <TouchableOpacity 
            style={styles.faqHeader} 
            onPress={() => setOpenIdx(openIdx === i ? null : i)}
          >
            <Text style={styles.faqQuestion}>{faq.q}</Text>
            {openIdx === i ? <ChevronUp size={18} color={GOLD} /> : <ChevronDown size={18} color="#475569" />}
          </TouchableOpacity>
          {openIdx === i && <Text style={styles.faqAnswer}>{faq.a}</Text>}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  title: { color: '#fff', fontSize: 28, fontWeight: '800' },
  subtitle: { color: '#475569', fontSize: 14, marginTop: 4, marginBottom: 24 },
  contactGrid: { flexDirection: 'row', gap: 12, marginBottom: 32 },
  contactCard: { flex: 1, backgroundColor: '#ffffff', padding: 16, borderRadius: 16, alignItems: 'center', borderWidth: 1, borderColor: '#e2e8f0' },
  contactLabel: { color: '#fff', fontSize: 11, fontWeight: '700', marginTop: 8 },
  sectionTitle: { color: '#fff', fontSize: 18, fontWeight: '700', marginBottom: 16 },
  faqBox: { backgroundColor: '#ffffff', borderRadius: 16, marginBottom: 10, borderWidth: 1, borderColor: '#e2e8f0', overflow: 'hidden' },
  faqHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  faqQuestion: { color: '#fff', fontSize: 14, fontWeight: '600', flex: 1, marginRight: 10 },
  faqAnswer: { color: '#475569', fontSize: 13, padding: 16, paddingTop: 0, lineHeight: 20 }
});