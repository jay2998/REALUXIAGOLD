import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar, View, Text, SafeAreaView, ScrollView, TouchableOpacity } from 'react-native';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';

import HomeScreen from './src/screens/HomeScreen';
import SearchScreen from './src/screens/SearchScreen';
import PropertyDetailsScreen from './src/screens/PropertyDetailsScreen';
import PostPropertyScreen from './src/screens/PostPropertyScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import ChatScreen from './src/screens/ChatScreen';

import { Home, Search, Plus, Phone, User } from 'lucide-react-native';
import Toast from 'react-native-toast-message';

const GOLD = '#d4af37';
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
        <SafeAreaView
          style={{
            flex: 1,
            backgroundColor: '#ffffff',
            padding: 24,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Text style={{ color: '#ef4444', fontSize: 22, fontWeight: '900', marginBottom: 16 }}>
            Critical Error
          </Text>
          <ScrollView style={{ maxHeight: 200, marginBottom: 24 }}>
            <Text style={{ color: '#475569', fontSize: 13, fontFamily: 'monospace', textAlign: 'center' }}>
              {this.state.error?.toString?.() || 'Unknown error'}
            </Text>
          </ScrollView>
          <TouchableOpacity
            onPress={this.handleRetry}
            style={{
              backgroundColor: GOLD,
              paddingHorizontal: 32,
              paddingVertical: 14,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: GOLD,
            }}
          >
            <Text style={{ color: '#0f172a', fontWeight: 'bold', fontSize: 16 }}>Restart Application</Text>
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
      <Icon size={20} color={focused ? GOLD : SLATE_500} strokeWidth={focused ? 2.5 : 2} />
      <Text
        style={{
          fontSize: 9.5,
          color: focused ? GOLD : SLATE_500,
          marginTop: 3,
          fontWeight: focused ? '700' : '500',
        }}
      >
        {label}
      </Text>
    </View>
  );
}

function MainTabs() {
  const { user } = useAuth();
  const { colors } = useTheme();

  const isAgent = user?.role?.toUpperCase?.() === 'AGENT';

  return (
    <View style={{ flex: 1 }}>

      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: '#ffffff',
            borderTopColor: '#e2e8f0',
            borderTopWidth: 1,
            height: 70,
            paddingBottom: 6,
            paddingTop: 4,
            elevation: 10,
            shadowColor: '#0f172a',
            shadowOffset: { width: 0, height: -4 },
            shadowOpacity: 0.1,
            shadowRadius: 12,
          },
          tabBarActiveTintColor: GOLD,
          tabBarInactiveTintColor: '#64748b',
          tabBarShowLabel: false,
          tabBarItemStyle: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 0,
            paddingVertical: 0,
            marginHorizontal: 0,
            marginVertical: 0,
            minWidth: 0,
            minHeight: 0,
            borderRightWidth: 1,
            borderRightColor: '#e2e8f0',
          },
        }}
      >
        <Tab.Screen
          name="HomeTab"
          component={HomeScreen}
          options={{
            tabBarLabel: '',
            tabBarIcon: ({ focused }) => (
              <TabBarIcon icon={Home} focused={focused} label="Home" />
            ),
          }}
        />
        <Tab.Screen
          name="SearchTab"
          component={SearchScreen}
          options={{
            tabBarLabel: '',
            tabBarIcon: ({ focused }) => (
              <TabBarIcon icon={Search} focused={focused} label="Find" />
            ),
          }}
        />

        {isAgent && (
          <Tab.Screen
            name="PostTab"
            component={PostPropertyScreen}
            options={{
              tabBarLabel: '',
              tabBarIcon: ({ focused }) => (
                <TabBarIcon icon={Plus} focused={focused} label="List" />
              ),
            }}
          />
        )}

        <Tab.Screen
          name="ChatTab"
          component={ChatScreen}
          options={{
            tabBarLabel: '',
            tabBarIcon: ({ focused }) => (
              <TabBarIcon icon={Phone} focused={focused} label="Help" />
            ),
          }}
        />

        <Tab.Screen
          name="ProfileTab"
          component={ProfileScreen}
          options={{
            tabBarLabel: '',
            tabBarIcon: ({ focused }) => (
              <TabBarIcon icon={User} focused={focused} label="Me" />
            ),
          }}
        />
      </Tab.Navigator>
    </View>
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
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: '#ffffff',
          alignItems: 'center',
          justifyContent: 'center',
          display: 'flex',
        }}
      >
        <Text style={{ color: GOLD, fontSize: 24, fontWeight: '800' }}>REALUXIA GOLD</Text>
      </SafeAreaView>
    );
  }

  return (
    <Stack.Navigator
      initialRouteName={!isAuthenticated ? 'Login' : 'MainTabs'}
      screenOptions={{
        headerStyle: { backgroundColor: '#ffffff' },
        headerTintColor: GOLD,
        headerTitleStyle: { fontWeight: '900', color: '#0f172a', fontSize: 18 },
        headerTitleAlign: 'center',
        headerShadowVisible: false,
        contentStyle: { backgroundColor: '#ffffff' },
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
      <ThemeProvider>
        <AuthProvider>
          <SafeAreaView style={{ flex: 1, backgroundColor: '#ffffff' }}>
            <StatusBar barStyle="dark-content" backgroundColor="#ffffff" translucent={false} />
            <NavigationContainer linking={linking}>
              <RootNavigator />
            </NavigationContainer>
            <Toast />
          </SafeAreaView>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
