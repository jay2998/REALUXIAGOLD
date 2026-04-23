import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, StatusBar, SafeAreaView, Image } from 'react-native';
import Colors from './Colors';

const brandIcon = require('./assets/images/realuxia-icon.png');

const LoadingScreen = () => {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
      <View style={styles.logoFrame}>
        <Image source={brandIcon} style={styles.logoIcon} />
      </View>
      <Text style={styles.title}>REALUXIA GOLD</Text>
      <Text style={styles.subtitle}>Luxury Property Marketplace</Text>
      
      <ActivityIndicator size="large" color={Colors.gold} />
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
    width: 140,
    height: 140,
    borderRadius: 40,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.25)',
    backgroundColor: '#0f1625',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
  },
  logoIcon: {
    width: 118,
    height: 118,
    borderRadius: 30,
  },
  title: {
    fontSize: 30,
    fontWeight: '900',
    color: Colors.gold,
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  subtitle: {
    color: '#c5ceda',
    fontSize: 14,
    marginBottom: 20,
    letterSpacing: 1.5,
  },
});

export default LoadingScreen;
