import React, { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, StyleSheet, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Mail, Lock, Eye, EyeOff, Crown } from 'lucide-react-native';
import { postJson } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const GOLD = '#d4af37';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();
  const { signIn } = useAuth();
  const { colors } = useTheme();

  const BG = colors?.bg || '#f8fafc';
  const CARD = colors?.card || '#ffffff';
  const MUTED = colors?.muted || '#475569';
  const TEXT = colors?.text || '#0f172a';
  const BORDER = colors?.border || '#e2e8f0';
  const CARDBORDER = colors?.cardBorder || '#e2e8f0';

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
    <View style={[styles.container, { backgroundColor: BG }]}>
      <View style={[styles.card, { backgroundColor: CARD, borderColor: BORDER }]}>
        <View style={styles.logoBox}>
          <Crown size={28} color="#ffffff" />
        </View>
        <Text style={[styles.brandText, { color: TEXT }]}>
          <Text style={{ color: TEXT }}>REALUXIA</Text>
          <Text style={{ color: GOLD }}>GOLD</Text>
        </Text>
        <Text style={[styles.title, { color: TEXT }]}>Welcome Back</Text>
        <Text style={[styles.subtitle, { color: MUTED }]}>Sign in to your Realuxia Gold account</Text>

        <View style={[styles.inputWrap, { backgroundColor: CARD, borderColor: CARDBORDER }]}>
          <Mail size={18} color={MUTED} style={{ marginRight: 10 }} />
          <TextInput
            style={[styles.input, { color: TEXT }]}
            placeholder="Email"
            placeholderTextColor={MUTED}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
        </View>

        <View style={[styles.inputWrap, { backgroundColor: CARD, borderColor: CARDBORDER }]}>
          <Lock size={18} color={MUTED} style={{ marginRight: 10 }} />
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

        <TouchableOpacity style={styles.btn} onPress={handleLogin} disabled={loading}>
          <Text style={styles.btnText}>{loading ? 'Signing In...' : 'Sign In'}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.link} onPress={() => navigation.navigate('Register')}>
          <Text style={[styles.linkText, { color: MUTED }]}>Don't have an account? <Text style={styles.linkBold}>Register</Text></Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', justifyContent: 'center', padding: 24 },
  card: { borderRadius: 24, padding: 28, borderWidth: 1, borderColor: '#e2e8f0' },
  logoBox: { width: 56, height: 56, borderRadius: 14, backgroundColor: GOLD, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginBottom: 12, borderWidth: 2, borderColor: GOLD },
  brandText: { fontSize: 20, fontWeight: '800', textAlign: 'center', letterSpacing: 1, marginBottom: 16 },
  title: { fontSize: 22, fontWeight: '800', textAlign: 'center' },
  subtitle: { fontSize: 13, textAlign: 'center', marginTop: 6, marginBottom: 24 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, paddingHorizontal: 14, borderWidth: 1, minHeight: 50, marginBottom: 12 },
  input: { flex: 1, fontSize: 14 },
  btn: { backgroundColor: GOLD, borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 8, borderWidth: 1, borderColor: GOLD, shadowColor: GOLD, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6 },
  btnText: { color: '#030712', fontSize: 15, fontWeight: '800' },
  link: { marginTop: 20, alignItems: 'center' },
  linkText: { fontSize: 13 },
  linkBold: { color: GOLD, fontWeight: '700' },
});
