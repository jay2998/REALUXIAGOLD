import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, StatusBar, SafeAreaView } from 'react-native';
import Colors from './Colors';

const LoadingScreen = () => {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
      <View style={styles.logoPlaceholder}>
        <Text style={styles.logoMark}>RG</Text>
      </View>

      {/* Title fixed: no longer pure white, using Gold for visibility */}
      <Text style={styles.title}>Realuxia Gold</Text>
      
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
  },
  logo: {
    width: 180,
    height: 180,
    marginBottom: 20,
  },
  logoPlaceholder: {
    width: 180,
    height: 180,
    borderRadius: 36,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.25)',
    backgroundColor: '#222222',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  logoMark: {
    fontSize: 54,
    fontWeight: '800',
    color: Colors.gold,
    letterSpacing: 2,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.gold,
    textShadowColor: Colors.textShadow,
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 5,
    marginBottom: 20,
  },
});

export default LoadingScreen;
