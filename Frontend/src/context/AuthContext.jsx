import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

const STORAGE_KEY = 'realuxia_auth';

const AuthContext = createContext(null);

const readStoredAuth = () => {
  if (typeof window === 'undefined') {
    return { token: '', refreshToken: '', user: null };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { token: '', refreshToken: '', user: null };
    }

    const parsed = JSON.parse(raw);
    return {
      token: parsed?.token || '',
      refreshToken: parsed?.refreshToken || '',
      user: parsed?.user || null,
    };
  } catch {
    return { token: '', refreshToken: '', user: null };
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
      token: nextAuth?.token || nextAuth?.accessToken || '',
      refreshToken: nextAuth?.refreshToken || '',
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
    setAuth({ token: '', refreshToken: '', user: null });
  };

  const refreshAuth = useCallback(async () => {
    if (!auth.refreshToken) return false;
    try {
      const response = await fetch(`/api/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: auth.refreshToken }),
      });
      if (!response.ok) throw new Error('Refresh failed');
      const data = await response.json();
      setAuth(prev => ({
        ...prev,
        token: data.accessToken || '',
        refreshToken: data.refreshToken || prev.refreshToken,
      }));
      return true;
    } catch {
      signOut();
      return false;
    }
  }, [auth.refreshToken]);

  return (
    <AuthContext.Provider
      value={{
        ...auth,
        isAuthenticated: Boolean(auth?.token && auth?.user),
        signIn,
        updateUser,
        signOut,
        refreshAuth,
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
