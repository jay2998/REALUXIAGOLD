import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Image, StatusBar, SafeAreaView } from 'react-native';
import Colors from './constants/Colors';

const LoadingScreen = () => {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
      {/* Keep one constant logo */}
      <Image 
        source={require('./assets/logo.png')} 
        style={styles.logo}
      />
      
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
    resizeMode: 'contain',
    marginBottom: 20,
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