import React, { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, StyleSheet, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Mail, Lock, Eye, EyeOff, Crown } from 'lucide-react-native';
import { postJson } from '../lib/api';
import { useAuth } from '../context/AuthContext';

const GOLD = '#d4af37';
const ROYAL_BLUE = '#1e3a8a';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();
  const { signIn } = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }
    setLoading(true);
    try {
      const response = await postJson('/auth/login', { email, password });
      signIn(response);
      navigation.navigate('MainTabs');
    } catch (err) {
      Alert.alert('Login Failed', err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.logoBox}>
          <Crown size={32} color={GOLD} />
        </View>
        <Text style={styles.title}>Welcome Back</Text>
        <Text style={styles.subtitle}>Sign in to your Realuxia Gold account</Text>

        <View style={styles.inputWrap}>
          <Mail size={18} color="#64748b" style={{ marginRight: 10 }} />
          <TextInput
            style={styles.input}
            placeholder="Email"
            placeholderTextColor="#475569"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
        </View>

        <View style={styles.inputWrap}>
          <Lock size={18} color="#64748b" style={{ marginRight: 10 }} />
          <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor="#475569"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            {showPassword ? <EyeOff size={18} color="#64748b" /> : <Eye size={18} color="#64748b" />}
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.btn} onPress={handleLogin} disabled={loading}>
          <Text style={styles.btnText}>{loading ? 'Signing In...' : 'Sign In'}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.link} onPress={() => navigation.navigate('Register')}>
          <Text style={styles.linkText}>Don't have an account? <Text style={styles.linkBold}>Register</Text></Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#030712', justifyContent: 'center', padding: 24 },
  card: { backgroundColor: '#0f172a', borderRadius: 24, padding: 28, borderWidth: 1, borderColor: '#1e293b' },
  logoBox: { width: 64, height: 64, borderRadius: 16, backgroundColor: ROYAL_BLUE, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginBottom: 20, borderWidth: 2, borderColor: GOLD },
  title: { color: '#fff', fontSize: 24, fontWeight: '800', textAlign: 'center' },
  subtitle: { color: '#64748b', fontSize: 13, textAlign: 'center', marginTop: 6, marginBottom: 24 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0f172a', borderRadius: 12, paddingHorizontal: 14, borderWidth: 1, borderColor: '#1e293b', minHeight: 50, marginBottom: 12 },
  input: { flex: 1, color: '#fff', fontSize: 14 },
  btn: { backgroundColor: ROYAL_BLUE, borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 8, borderWidth: 1, borderColor: GOLD },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  link: { marginTop: 20, alignItems: 'center' },
  linkText: { color: '#64748b', fontSize: 13 },
  linkBold: { color: GOLD, fontWeight: '700' },
});
