import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';

import Home from './pages/Home';
import Search from './pages/Search';
import PropertyDetails from './pages/PropertyDetails';
import Auth from './pages/Auth';
import Profile from './pages/Profile';
import Support from './pages/Support';
import SavedProperties from './pages/SavedProperties';
import PostProperty from './pages/PostProperty';
import ChatScreen from './pages/ChatScreen';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import CookiePolicy from './pages/CookiePolicy';
import NotFound from './pages/NotFound';
import AgentDirectory from './pages/AgentDirectory';
import SavedSearches from './pages/SavedSearches';

import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';

// Scroll to top on route change
const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
      <AuthProvider>
        <Router>
          <ScrollToTop />

          <div className="selection:bg-primary-500/30 selection:text-primary-200 bg-slate-50 min-h-screen">
            {/* Navbar fixed top offset */}
            <div className="pt-[72px]">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/search" element={<Search />} />
                <Route path="/property/:id" element={<PropertyDetails />} />
                <Route path="/auth" element={<Auth />} />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/chat"
                  element={
                    <ProtectedRoute>
                      <ChatScreen />
                    </ProtectedRoute>
                  }
                />
                <Route path="/agents" element={<AgentDirectory />} />
                <Route path="/saved-searches" element={<SavedSearches />} />
                <Route path="/support" element={<Support />} />
                <Route
                  path="/saved"
                  element={
                    <ProtectedRoute>
                      <SavedProperties />
                    </ProtectedRoute>
                  }
                />
                <Route path="/privacy" element={<PrivacyPolicy />} />
                <Route path="/terms" element={<TermsOfService />} />
                <Route path="/cookies" element={<CookiePolicy />} />
                <Route
                  path="/post-property"
                  element={<ProtectedRoute><PostProperty /></ProtectedRoute>}
                />
                <Route
                  path="/post-property/:id"
                  element={<ProtectedRoute><PostProperty /></ProtectedRoute>}
                />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </div>
          </div>
        </Router>
      </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;

