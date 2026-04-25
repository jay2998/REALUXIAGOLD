import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar, View, Text, SafeAreaView, ScrollView } from 'react-native';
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
  render() {
    if (this.state.hasError) {
      return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#030712', padding: 24, justifyContent: 'center' }}>
          <Text style={{ color: '#f87171', fontSize: 20, fontWeight: '800', marginBottom: 12 }}>Something went wrong</Text>
          <ScrollView>
            <Text style={{ color: '#94a3b8', fontSize: 13, fontFamily: 'monospace' }}>
              {this.state.error?.toString?.() || 'Unknown error'}
            </Text>
          </ScrollView>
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

function RootNavigator() {
  const { isAuthenticated } = useAuth();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsReady(true), 150);
    return () => clearTimeout(timer);
  }, []);

  if (!isReady) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#030712', alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: GOLD, fontSize: 24, fontWeight: '800' }}>REALUXIA GOLD</Text>
      </SafeAreaView>
    );
  }

  return (
    <Stack.Navigator
      initialRouteName={isAuthenticated ? 'MainTabs' : 'Login'}
      screenOptions={{
        headerStyle: { backgroundColor: '#030712' },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: 'bold' },
        contentStyle: { backgroundColor: '#030712' },
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Register" component={RegisterScreen} options={{ headerShown: false }} />
      <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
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
          <NavigationContainer>
            <RootNavigator />
          </NavigationContainer>
        </SafeAreaView>
      </AuthProvider>
    </ErrorBoundary>
  );
}
