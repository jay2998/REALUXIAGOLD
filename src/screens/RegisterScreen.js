import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Mail, Lock, User, Phone, Crown, Eye, EyeOff, MapPin } from 'lucide-react-native';
import { postJson } from '../lib/api';
import { useAuth } from '../context/AuthContext';

const GOLD = '#d4af37';
const ROYAL_BLUE = '#1e3a8a';

const cities = ['Lahore', 'Islamabad', 'Karachi', 'Rawalpindi', 'Gujranwala', 'Faisalabad', 'Multan'];

export default function RegisterScreen() {
  const navigation = useNavigation();
  const { signIn } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Lahore');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState('tenant');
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
        <Text style={styles.brand}>REALUXIA GOLD</Text>
        <Text style={styles.title}>Create Account</Text>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <View style={styles.roleRow}>
          <TouchableOpacity style={[styles.roleBtn, role === 'tenant' && styles.roleBtnActive]} onPress={() => setRole('tenant')}>
            <Text style={[styles.roleText, role === 'tenant' && styles.roleTextActive]}>I am a Customer</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.roleBtn, role === 'agent' && styles.roleBtnActive]} onPress={() => setRole('agent')}>
            <Text style={[styles.roleText, role === 'agent' && styles.roleTextActive]}>I am an Agent</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.inputWrap}>
          <User size={18} color="#64748b" />
          <TextInput style={styles.input} placeholder="Full Name" placeholderTextColor="#475569" value={name} onChangeText={setName} />
        </View>

        <View style={styles.inputWrap}>
          <Mail size={18} color="#64748b" />
          <TextInput style={styles.input} placeholder="Email" placeholderTextColor="#475569" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Select Your City</Text>
          <View style={styles.cityRow}>
            {cities.map(c => (
              <TouchableOpacity 
                key={c} 
                style={[styles.cityChip, city === c && styles.cityChipActive]} 
                onPress={() => setCity(c)}
              >
                <Text style={[styles.cityText, city === c && styles.cityTextActive]}>{c}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.inputWrap}>
          <Phone size={18} color="#64748b" />
          <TextInput style={styles.input} placeholder="Phone (optional)" placeholderTextColor="#475569" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        </View>

        <View style={styles.inputWrap}>
          <Lock size={18} color="#64748b" />
          <TextInput style={styles.input} placeholder="Password" placeholderTextColor="#475569" value={password} onChangeText={setPassword} secureTextEntry={!showPassword} />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            {showPassword ? <EyeOff size={18} color="#64748b" /> : <Eye size={18} color="#64748b" />}
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.btn} onPress={handleRegister} disabled={loading}>
          <Text style={styles.btnText}>{loading ? 'Creating Account...' : 'Create Account'}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Login')} style={{ marginTop: 20 }}>
          <Text style={styles.link}>Already have an account? <Text style={{ color: GOLD, fontWeight: '700' }}>Sign In</Text></Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#030712' },
  content: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  logoBox: { width: 60, height: 60, backgroundColor: ROYAL_BLUE, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 16, alignSelf: 'center', borderWidth: 2, borderColor: GOLD },
  brand: { color: '#fff', fontSize: 20, fontWeight: '800', textAlign: 'center', marginBottom: 4 },
  title: { color: '#94a3b8', fontSize: 14, textAlign: 'center', marginBottom: 24 },
  error: { color: '#f87171', textAlign: 'center', marginBottom: 12, fontSize: 13 },
  roleRow: { flexDirection: 'row', marginBottom: 16, backgroundColor: '#0f172a', borderRadius: 12, padding: 4 },
  roleBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  roleBtnActive: { backgroundColor: ROYAL_BLUE, borderWidth: 1, borderColor: GOLD },
  roleText: { color: '#64748b', fontSize: 13, fontWeight: '700' },
  roleTextActive: { color: '#fff' },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0f172a', borderRadius: 12, paddingHorizontal: 14, borderWidth: 1, borderColor: '#1e293b', marginBottom: 12, height: 50 },
  input: { flex: 1, color: '#fff', fontSize: 14, marginLeft: 10 },
  btn: { backgroundColor: ROYAL_BLUE, borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 8, borderWidth: 1, borderColor: GOLD },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  link: { color: '#64748b', textAlign: 'center', fontSize: 13 },
});
