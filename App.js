import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar, View, Text, SafeAreaView, ScrollView, TouchableOpacity } from 'react-native';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import HomeScreen from './src/screens/HomeScreen';
import SearchScreen from './src/screens/SearchScreen';
import PropertyDetailsScreen from './src/screens/PropertyDetailsScreen';
import PostPropertyScreen from './src/screens/PostPropertyScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import ChatScreen from './src/screens/ChatScreen';
import { Home, Search, Plus, MessageSquare, User } from 'lucide-react-native';

const GOLD = '#d4af37';
const ROYAL_BLUE = '#1e3a8a';
const SLATE_500 = '#64748b';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Error Boundary to catch icon/import crashes
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };
  render() {
    if (this.state.hasError) {
      return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#030712', padding: 24, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ color: '#f87171', fontSize: 22, fontWeight: '900', marginBottom: 16 }}>Critical Error</Text>
          <ScrollView style={{ maxHeight: 200, marginBottom: 24 }}>
            <Text style={{ color: '#94a3b8', fontSize: 13, fontFamily: 'monospace', textAlign: 'center' }}>
              {this.state.error?.toString?.() || 'Unknown error'}
            </Text>
          </ScrollView>
          <TouchableOpacity 
            onPress={this.handleRetry}
            style={{ backgroundColor: ROYAL_BLUE, paddingHorizontal: 32, paddingVertical: 14, borderRadius: 16, borderWidth: 1, borderColor: GOLD }}
          >
            <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>Restart Application</Text>
          </TouchableOpacity>
        </SafeAreaView>
      );
    }
    return this.props.children;
  }
}

function TabBarIcon({ icon: Icon, focused, label }) {
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Icon size={24} color={focused ? GOLD : SLATE_500} strokeWidth={focused ? 2.5 : 2} />
      <Text style={{
        fontSize: 10,
        color: focused ? GOLD : SLATE_500,
        marginTop: 2,
        fontWeight: focused ? '600' : '400'
      }}>
        {label}
      </Text>
    </View>
  );
}

function MainTabs() {
  const { user } = useAuth();
  const isAgent = user?.role === 'agent';

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#030712',
          borderTopColor: '#1e293b',
          borderTopWidth: 1,
          height: 70,
          paddingBottom: 10,
        },
        tabBarActiveTintColor: GOLD,
        tabBarInactiveTintColor: SLATE_500,
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          tabBarLabel: '',
          tabBarIcon: ({ focused }) => <TabBarIcon icon={Home} focused={focused} label="Home" />,
        }}
      />
      <Tab.Screen
        name="SearchTab"
        component={SearchScreen}
        options={{
          tabBarLabel: '',
          tabBarIcon: ({ focused }) => <TabBarIcon icon={Search} focused={focused} label="Search" />,
        }}
      />
      {isAgent && (
        <Tab.Screen
          name="PostTab"
          component={PostPropertyScreen}
          options={{
            tabBarLabel: '',
            tabBarIcon: ({ focused }) => <TabBarIcon icon={Plus} focused={focused} label="List" />,
          }}
        />
      )}
      <Tab.Screen
        name="ChatTab"
        component={ChatScreen}
        options={{
          tabBarLabel: '',
          tabBarIcon: ({ focused }) => <TabBarIcon icon={MessageSquare} focused={focused} label="Chat" />,
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{
          tabBarLabel: '',
          tabBarIcon: ({ focused }) => <TabBarIcon icon={User} focused={focused} label="Profile" />,
        }}
      />
    </Tab.Navigator>
  );
}

const linking = {
  prefixes: ['realuxia://', 'https://realuxiagold.com'],
  config: {
    screens: {
      Login: 'login',
      Register: 'register',
      MainTabs: {
        path: 'app',
        screens: {
          HomeTab: 'home',
          SearchTab: 'search',
          PostTab: 'post',
          ChatTab: 'chat',
          ProfileTab: 'profile',
        },
      },
      PropertyDetails: 'property/:propertyId',
    },
  },
};

function RootNavigator() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#030712', alignItems: 'center', justifyContent: 'center', display: 'flex' }}>
        <Text style={{ color: GOLD, fontSize: 24, fontWeight: '800' }}>REALUXIA GOLD</Text>
      </SafeAreaView>
    );
  }

  return (
    <Stack.Navigator
      initialRouteName="Login"
      screenOptions={{
        headerStyle: { backgroundColor: '#030712' },
        headerTintColor: GOLD,
        headerTitleStyle: { fontWeight: '900', color: '#fff', fontSize: 18 },
        headerTitleAlign: 'center',
        headerShadowVisible: false,
        contentStyle: { backgroundColor: '#030712' },
      }}
    >
      {!isAuthenticated ? (
        <>
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Register" component={RegisterScreen} options={{ headerShown: false }} />
        </>
      ) : (
        <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
      )}
      <Stack.Screen name="PropertyDetails" component={PropertyDetailsScreen} options={{ title: 'Property Details' }} />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <SafeAreaView style={{ flex: 1, backgroundColor: '#030712' }}>
          <StatusBar barStyle="light-content" backgroundColor="#030712" translucent={false} />
          <NavigationContainer linking={linking}>
            <RootNavigator />
          </NavigationContainer>
        </SafeAreaView>
      </AuthProvider>
    </ErrorBoundary>
  );
}
