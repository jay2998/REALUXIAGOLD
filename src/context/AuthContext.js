import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState({ token: null, user: null, loading: true });

  useEffect(() => {
    const loadAuth = async () => {
      try {
        const stored = await AsyncStorage.getItem('realuxia_auth');
        if (stored) {
          const parsed = JSON.parse(stored);
          setAuth({ token: parsed.token, user: parsed.user, loading: false });
        } else {
          setAuth({ token: null, user: null, loading: false });
        }
      } catch {
        setAuth({ token: null, user: null, loading: false });
      }
    };
    loadAuth();
  }, []);

  const signIn = async (data) => {
    const newAuth = { token: data.token, user: data.user };
    await AsyncStorage.setItem('realuxia_auth', JSON.stringify(newAuth));
    setAuth({ ...newAuth, loading: false });
  };

  const signOut = async () => {
    await AsyncStorage.removeItem('realuxia_auth');
    setAuth({ token: null, user: null, loading: false });
  };

  const updateUser = (updates) => {
    setAuth((current) => {
      const updated = { ...current, user: { ...current.user, ...updates } };
      AsyncStorage.setItem('realuxia_auth', JSON.stringify({ token: updated.token, user: updated.user }));
      return updated;
    });
  };

  return (
    <AuthContext.Provider value={{
      token: auth.token,
      user: auth.user,
      isAuthenticated: !!auth.token,
      loading: auth.loading,
      signIn,
      signOut,
      updateUser,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
