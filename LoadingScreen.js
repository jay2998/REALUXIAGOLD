import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, StatusBar, SafeAreaView } from 'react-native';
import { Crown } from 'lucide-react-native';
import Colors from './Colors';

const LoadingScreen = () => {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
      <View style={styles.logoFrame}>
        <View style={styles.logoIcon}>
          <Crown size={56} color={Colors.gold} strokeWidth={1.5} />
        </View>
      </View>
      <View style={styles.brandRow}>
        <Text style={styles.brandText}>REALUXIA</Text>
        <Text style={styles.brandGold}>GOLD</Text>
      </View>
      <Text style={styles.subtitle}>Premium Real Estate in Pakistan</Text>
      
      <ActivityIndicator size="large" color={Colors.gold} style={styles.spinner} />
      <Text style={styles.loadingText}>Loading your experience...</Text>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  logoFrame: {
    width: 120,
    height: 120,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: 'rgba(212, 175, 55, 0.3)',
    backgroundColor: Colors.royalBlue,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: Colors.gold,
    shadowOpacity: 0.15,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 0 },
    elevation: 10,
  },
  logoIcon: {
    width: 120,
    height: 120,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  brandText: {
    fontSize: 28,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: 2,
  },
  brandGold: {
    fontSize: 28,
    fontWeight: '900',
    color: Colors.gold,
    letterSpacing: 2,
    marginLeft: 4,
  },
  subtitle: {
    color: '#94a3b8',
    fontSize: 14,
    marginBottom: 32,
    letterSpacing: 1,
    fontWeight: '500',
  },
  spinner: {
    marginBottom: 12,
  },
  loadingText: {
    color: '#64748b',
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
    fontWeight: '600',
  },
});

export default LoadingScreen;
