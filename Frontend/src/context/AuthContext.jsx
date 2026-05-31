import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

const STORAGE_KEY = 'realuxia_auth';

const AuthContext = createContext(null);

const readStoredAuth = () => {
  if (typeof window === 'undefined') {
    return { token: '', user: null };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { token: '', user: null };
    }

    const parsed = JSON.parse(raw);
    return {
      token: parsed?.token || '',
      user: parsed?.user || null,
    };
  } catch {
    return { token: '', user: null };
  }
};

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(readStoredAuth);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    if (!auth?.token || !auth?.user) {
      window.localStorage.removeItem(STORAGE_KEY);
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
  }, [auth]);

  const signIn = (nextAuth) => {
    setAuth({
      token: nextAuth?.token || '',
      user: nextAuth?.user || null,
    });
  };

  const updateUser = useCallback((updates) => {
    setAuth((current) => ({
      ...current,
      user: current.user ? { ...current.user, ...updates } : current.user,
    }));
  }, []);

  const signOut = () => {
    setAuth({ token: '', user: null });
  };

  return (
    <AuthContext.Provider
      value={{
        ...auth,
        isAuthenticated: Boolean(auth?.token && auth?.user),
        signIn,
        updateUser,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
};
