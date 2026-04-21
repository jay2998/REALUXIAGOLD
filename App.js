import React, { useState, useEffect } from 'react';
import LoadingScreen from './LoadingScreen';
import { View, Text } from 'react-native';
import Colors from './constants/Colors';

export default function App() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate checking authentication or fetching data
    setTimeout(() => {
      setIsLoading(false);
    }, 3000);
  }, []);

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <View style={{ flex: 1, backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ color: Colors.gold, fontSize: 20 }}>Welcome to Realuxia Gold Dashboard</Text>
    </View>
  );
}