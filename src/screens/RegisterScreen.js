import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Mail, Lock, User, Phone, Crown, Eye, EyeOff, MapPin } from 'lucide-react-native';
import { postJson } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const GOLD = '#d4af37';

const cities = ['Lahore', 'Islamabad', 'Karachi', 'Rawalpindi', 'Gujranwala', 'Faisalabad', 'Multan'];

export default function RegisterScreen() {
  const navigation = useNavigation();
  const { signIn } = useAuth();
  const { colors } = useTheme();

  const BG = colors?.bg || '#f8fafc';
  const CARD = colors?.card || '#ffffff';
  const BORDER = colors?.border || '#e2e8f0';
  const MUTED = colors?.muted || '#475569';
  const TEXT = colors?.text || '#0f172a';
  const CARDBORDER = colors?.cardBorder || '#e2e8f0';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Lahore');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState('TENANT');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name || !email || !password) {
      setError('Please fill all required fields');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const response = await postJson('/auth/register', { name, email, password, phone, role, city });
      signIn(response);
      navigation.navigate('MainTabs');
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.logoBox}>
          <Crown size={32} color={GOLD} />
        </View>
        <Text style={[styles.brand, { color: TEXT }]}>REALUXIA GOLD</Text>
        <Text style={[styles.title, { color: MUTED }]}>Create Account</Text>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <View style={[styles.roleRow, { backgroundColor: CARD }]}>
          <TouchableOpacity style={[styles.roleBtn, role === 'TENANT' && styles.roleBtnActive]} onPress={() => setRole('TENANT')}>
            <Text style={[styles.roleText, role === 'TENANT' && styles.roleTextActive]}>I am a Customer</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.roleBtn, role === 'AGENT' && styles.roleBtnActive]} onPress={() => setRole('AGENT')}>
            <Text style={[styles.roleText, role === 'AGENT' && styles.roleTextActive]}>I am an Agent</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.inputWrap, { backgroundColor: CARD, borderColor: CARDBORDER }]}>
          <User size={18} color={MUTED} />
          <TextInput style={[styles.input, { color: TEXT }]} placeholder="Full Name" placeholderTextColor={MUTED} value={name} onChangeText={setName} />
        </View>

        <View style={[styles.inputWrap, { backgroundColor: CARD, borderColor: CARDBORDER }]}>
          <Mail size={18} color={MUTED} />
          <TextInput style={[styles.input, { color: TEXT }]} placeholder="Email" placeholderTextColor={MUTED} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: MUTED }]}>Select Your City</Text>
          <View style={styles.cityRow}>
            {cities.map(c => (
              <TouchableOpacity 
                key={c} 
                style={[styles.cityChip, { backgroundColor: CARD, borderColor: CARDBORDER }, city === c && styles.cityChipActive]} 
                onPress={() => setCity(c)}
              >
                <Text style={[styles.cityText, { color: MUTED }, city === c && styles.cityTextActive]}>{c}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={[styles.inputWrap, { backgroundColor: CARD, borderColor: CARDBORDER }]}>
          <Phone size={18} color={MUTED} />
          <TextInput style={[styles.input, { color: TEXT }]} placeholder="Phone (optional)" placeholderTextColor={MUTED} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        </View>

        <View style={[styles.inputWrap, { backgroundColor: CARD, borderColor: CARDBORDER }]}>
          <Lock size={18} color={MUTED} />
          <TextInput
            style={[styles.input, { color: TEXT }]}
            placeholder="Password"
            placeholderTextColor={MUTED}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            {showPassword ? <EyeOff size={18} color={MUTED} /> : <Eye size={18} color={MUTED} />}
          </TouchableOpacity>
        </View>

        <Text style={[styles.passwordHint, { color: MUTED }]}>
          Password must be 8+ chars with 1 uppercase letter, 1 number, and 1 special character.
        </Text>

        <TouchableOpacity style={styles.btn} onPress={handleRegister} disabled={loading}>
          <Text style={styles.btnText}>{loading ? 'Creating Account...' : 'Create Account'}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Login')} style={{ marginTop: 20 }}>
          <Text style={[styles.link, { color: MUTED }]}>Already have an account? <Text style={{ color: GOLD, fontWeight: '700' }}>Sign In</Text></Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  content: { flexGrow: 1, justifyContent: 'flex-start', padding: 24 },
  logoBox: { width: 60, height: 60, backgroundColor: GOLD, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 16, alignSelf: 'center', borderWidth: 2, borderColor: GOLD },
  brand: { fontSize: 20, fontWeight: '800', textAlign: 'center', marginBottom: 4 },
  title: { fontSize: 14, textAlign: 'center', marginBottom: 24 },
  error: { color: '#f87171', textAlign: 'center', marginBottom: 12, fontSize: 13 },
  roleRow: { flexDirection: 'row', marginBottom: 16, borderRadius: 12, padding: 4 },
  roleBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  roleBtnActive: { backgroundColor: GOLD, borderWidth: 1, borderColor: GOLD },
  roleText: { color: '#475569', fontSize: 13, fontWeight: '700' },
  roleTextActive: { color: '#fff' },

  inputWrap: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, paddingHorizontal: 14, borderWidth: 1, marginBottom: 12, height: 50 },
  input: { flex: 1, fontSize: 14, marginLeft: 10 },

  inputGroup: { marginBottom: 12 },
  label: { fontSize: 13, marginBottom: 8, fontWeight: '700' },
  cityRow: { flexDirection: 'row', flexWrap: 'wrap' },

  cityChip: { borderWidth: 1, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 999 },
  cityChipActive: { backgroundColor: GOLD, borderColor: GOLD },

  cityText: { fontSize: 13, fontWeight: '700' },
  cityTextActive: { color: '#fff' },

  btn: { backgroundColor: GOLD, borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 8, borderWidth: 1, borderColor: GOLD },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  link: { textAlign: 'center', fontSize: 13 },
  passwordHint: { fontSize: 12, marginTop: -4, marginBottom: 12, textAlign: 'left' },
});
