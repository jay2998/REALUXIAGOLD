import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, Alert
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Mail, Lock, User, Phone, Crown, Eye, EyeOff } from 'lucide-react-native';
import { postJson } from '../lib/api';
import { useAuth } from '../context/AuthContext';

const GOLD = '#d4af37';

const cities = ['Lahore', 'Islamabad', 'Karachi', 'Rawalpindi', 'Gujranwala', 'Faisalabad', 'Multan'];

export default function AuthScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { signIn } = useAuth();

  const [mode, setMode] = useState(route?.params?.mode || 'login');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    city: null,
    role: 'TENANT',
  });

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleLogin = async () => {
    if (!form.email || !form.password) {
      setError('Please enter email and password');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const response = await postJson('/auth/login', { email: form.email, password: form.password });
      signIn(response);
      navigation.goBack();
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!form.name || !form.email || !form.password) {
      setError('Please fill name, email, and password');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const response = await postJson('/auth/register', {
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone,
        role: form.role,
        city: form.city || undefined,
      });
      signIn(response);
      navigation.goBack();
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
        <Text style={styles.brand}>REALUXIA GOLD</Text>

        {/* Tabs */}
        <View style={styles.tabRow}>
          <TouchableOpacity
            style={[styles.tab, mode === 'login' && styles.tabActive]}
            onPress={() => { setMode('login'); setError(''); }}
          >
            <Text style={[styles.tabText, mode === 'login' && styles.tabTextActive]}>Sign In</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, mode === 'register' && styles.tabActive]}
            onPress={() => { setMode('register'); setError(''); }}
          >
            <Text style={[styles.tabText, mode === 'register' && styles.tabTextActive]}>Create Account</Text>
          </TouchableOpacity>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        {mode === 'register' && (
          <>
            {/* Role toggle */}
            <View style={styles.roleRow}>
              <TouchableOpacity style={[styles.roleBtn, form.role === 'TENANT' && styles.roleBtnActive]} onPress={() => update('role', 'TENANT')}>
                <Text style={[styles.roleText, form.role === 'TENANT' && styles.roleTextActive]}>Customer</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.roleBtn, form.role === 'AGENT' && styles.roleBtnActive]} onPress={() => update('role', 'AGENT')}>
                <Text style={[styles.roleText, form.role === 'AGENT' && styles.roleTextActive]}>Agent</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.inputWrap}>
              <User size={18} color="#64748b" />
              <TextInput style={styles.input} placeholder="Full Name" placeholderTextColor="#94a3b8" value={form.name} onChangeText={(v) => update('name', v)} />
            </View>
          </>
        )}

        <View style={styles.inputWrap}>
          <Mail size={18} color="#64748b" />
          <TextInput
            style={styles.input}
            placeholder="Email"
            placeholderTextColor="#94a3b8"
            value={form.email}
            onChangeText={(v) => update('email', v)}
            autoCapitalize="none"
            keyboardType="email-address"
          />
        </View>

        {mode === 'register' && (
          <View style={styles.inputWrap}>
            <Phone size={18} color="#64748b" />
            <TextInput style={styles.input} placeholder="Phone (optional)" placeholderTextColor="#94a3b8" value={form.phone} onChangeText={(v) => update('phone', v)} keyboardType="phone-pad" />
          </View>
        )}

        <View style={styles.inputWrap}>
          <Lock size={18} color="#64748b" />
          <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor="#94a3b8"
            value={form.password}
            onChangeText={(v) => update('password', v)}
            secureTextEntry={!showPassword}
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            {showPassword ? <EyeOff size={18} color="#64748b" /> : <Eye size={18} color="#64748b" />}
          </TouchableOpacity>
        </View>

        {mode === 'register' && (
          <View style={styles.citySection}>
            <Text style={styles.cityLabel}>City (optional)</Text>
            <View style={styles.cityRow}>
              {cities.map(c => (
                <TouchableOpacity
                  key={c}
                  style={[styles.cityChip, form.city === c && styles.cityChipActive]}
                  onPress={() => update('city', form.city === c ? null : c)}
                >
                  <Text style={[styles.cityText, form.city === c && styles.cityTextActive]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        <TouchableOpacity
          style={[styles.btn, loading && { opacity: 0.6 }]}
          onPress={mode === 'login' ? handleLogin : handleRegister}
          disabled={loading}
        >
          <Text style={styles.btnText}>
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </Text>
        </TouchableOpacity>

        {mode === 'login' && (
          <TouchableOpacity style={styles.switchLink} onPress={() => { setMode('register'); setError(''); }}>
            <Text style={styles.switchText}>Don't have an account? <Text style={{ color: GOLD, fontWeight: '700' }}>Register</Text></Text>
          </TouchableOpacity>
        )}
        {mode === 'register' && (
          <TouchableOpacity style={styles.switchLink} onPress={() => { setMode('login'); setError(''); }}>
            <Text style={styles.switchText}>Already have an account? <Text style={{ color: GOLD, fontWeight: '700' }}>Sign In</Text></Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  content: { flexGrow: 1, justifyContent: 'flex-start', padding: 24, paddingTop: 40 },
  logoBox: { width: 60, height: 60, backgroundColor: GOLD, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 12, alignSelf: 'center', borderWidth: 2, borderColor: GOLD },
  brand: { fontSize: 20, fontWeight: '800', textAlign: 'center', color: '#0f172a', marginBottom: 24 },

  tabRow: { flexDirection: 'row', backgroundColor: '#f1f5f9', borderRadius: 12, padding: 3, marginBottom: 20 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  tabActive: { backgroundColor: '#ffffff', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 2 },
  tabText: { color: '#64748b', fontSize: 14, fontWeight: '600' },
  tabTextActive: { color: GOLD, fontWeight: '700' },

  error: { color: '#f87171', textAlign: 'center', marginBottom: 12, fontSize: 13 },

  roleRow: { flexDirection: 'row', marginBottom: 16, backgroundColor: '#f1f5f9', borderRadius: 12, padding: 3 },
  roleBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  roleBtnActive: { backgroundColor: GOLD },
  roleText: { color: '#64748b', fontSize: 13, fontWeight: '700' },
  roleTextActive: { color: '#fff' },

  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#ffffff', borderRadius: 12, paddingHorizontal: 14, borderWidth: 1, borderColor: '#e2e8f0', marginBottom: 12, height: 50 },
  input: { flex: 1, fontSize: 14, color: '#0f172a', marginLeft: 10 },

  citySection: { marginBottom: 12 },
  cityLabel: { fontSize: 12, fontWeight: '600', color: '#64748b', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  cityRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cityChip: { backgroundColor: '#ffffff', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6, borderWidth: 1, borderColor: '#e2e8f0' },
  cityChipActive: { backgroundColor: GOLD, borderColor: GOLD },
  cityText: { color: '#64748b', fontSize: 12, fontWeight: '600' },
  cityTextActive: { color: '#fff' },

  btn: { backgroundColor: GOLD, borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 8, borderWidth: 1, borderColor: GOLD },
  btnText: { color: '#030712', fontSize: 15, fontWeight: '800' },

  switchLink: { marginTop: 20, alignItems: 'center' },
  switchText: { color: '#64748b', fontSize: 13 },
});
