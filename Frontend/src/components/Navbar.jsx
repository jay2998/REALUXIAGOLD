import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, PlusCircle, User, LogIn, Heart, MessageCircle, Menu, X, Crown, Moon, Sun, Globe } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { t } from '../lib/i18n';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { isAuthenticated, user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLang } = useLanguage();

  const handleSearch = (e) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const handleSearchClick = () => {
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const isActive = (path) => pathname === path || pathname.startsWith(path + '/');

  const handleSignOut = () => {
    signOut();
    setIsOpen(false);
    navigate('/');
  };

  const navLinkClass = (path) =>
    `px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ${isActive(path) ? 'text-accent-gold bg-accent-gold/10' : 'text-slate-700 hover:bg-slate-100'}`;

  return (
    <nav className="z-50 fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm dark:bg-slate-900/95 dark:border-slate-700/80">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 self-center group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent-gold to-yellow-600 flex items-center justify-center shadow-sm group-hover:shadow-md group-hover:scale-110 transition-all duration-300">
              <Crown className="w-5 h-5 text-white" />
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-extrabold tracking-tight text-primary-500 dark:text-primary-300">
                REALUXIA
              </span>
              <span className="text-lg font-extrabold tracking-tight text-gradient-gold">
                GOLD
              </span>
            </div>
          </Link>

          {/* Desktop Search */}
          <div className="hidden md:flex flex-1 max-w-md mx-6 self-center">
            <div className="relative w-full flex items-center">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearch}
                placeholder={t('nav.search_placeholder', lang)}
                className="w-full h-10 pl-10 pr-24 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-accent-gold/30 focus:border-accent-gold focus:bg-white transition-all dark:bg-slate-800 dark:border-slate-600 dark:text-slate-200"
              />
              <button
                onClick={handleSearchClick}
                className="absolute right-1 top-1/2 -translate-y-1/2 h-8 px-3 rounded-lg bg-accent-gold text-slate-900 text-xs font-bold hover:bg-accent-gold-dark transition-colors flex items-center gap-1"
              >
                <Search className="w-3 h-3" /> {t('nav.search_btn', lang)}
              </button>
            </div>
          </div>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-1 shrink-0 self-center">
            {/* Language Toggle */}
            <button
              onClick={toggleLang}
              className="px-2.5 py-2 rounded-xl text-xs font-bold text-slate-500 hover:text-accent-gold hover:bg-slate-100 transition-all flex items-center gap-1"
              title={lang === 'en' ? 'Switch to Urdu' : 'انگریزی میں تبدیل کریں'}
            >
              <Globe className="w-3.5 h-3.5" />
              {lang === 'en' ? 'EN' : 'اردو'}
            </button>

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-slate-500 hover:text-accent-gold hover:bg-slate-100 transition-all"
              title={theme === 'light' ? 'Dark mode' : 'Light mode'}
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            <Link to="/search" className={navLinkClass('/search')}>
              {t('nav.browse', lang)}
            </Link>
            <Link to="/agents" className={navLinkClass('/agents')}>
              {t('nav.agents', lang)}
            </Link>
            <Link to="/support" className={navLinkClass('/support')}>
              {t('nav.support', lang)}
            </Link>

            {isAuthenticated && (
              <>
                <Link to="/saved" className={`p-2 rounded-xl transition-all ${isActive('/saved') ? 'text-accent-gold bg-accent-gold/10' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'}`} title="Saved Properties">
                  <Heart className="w-[18px] h-[18px]" />
                </Link>
                <Link to="/chat" className={`p-2 rounded-xl transition-all ${isActive('/chat') ? 'text-accent-gold bg-accent-gold/10' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'}`} title="Messages">
                  <MessageCircle className="w-[18px] h-[18px]" />
                </Link>
              </>
            )}

            <Link to="/post-property" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold bg-gradient-gold text-primary-500 hover:shadow-lg active:scale-95 transition-all ml-1">
              <PlusCircle className="w-4 h-4" />
              {t('nav.sell', lang)}
            </Link>

            {isAuthenticated ? (
              <Link to="/profile" className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ${isActive('/profile') ? 'text-accent-gold bg-accent-gold/10' : 'text-slate-700 hover:bg-slate-100'}`}>
                <User className="w-4 h-4" />
                <span className="max-w-[80px] truncate">{user?.name?.split(' ')[0] || 'Profile'}</span>
              </Link>
            ) : (
              <Link to="/auth" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold text-white bg-gradient-dark hover:shadow-lg active:scale-95 transition-all ml-1">
                <LogIn className="w-4 h-4" />
                {t('nav.signin', lang)}
              </Link>
            )}
          </div>

          {/* Mobile Toggle */}
          <div className="md:hidden flex items-center gap-1">
            <button onClick={toggleLang} className="p-2 rounded-xl text-xs font-bold text-slate-500 hover:text-accent-gold transition-all">
              {lang === 'en' ? 'EN' : 'اردو'}
            </button>
            <button onClick={toggleTheme} className="p-2 rounded-xl text-slate-500 hover:text-accent-gold transition-all">
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
            <button className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors" onClick={() => setIsOpen(!isOpen)} aria-label="Toggle menu">
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-slate-200/80 bg-white shadow-xl dark:bg-slate-900 dark:border-slate-700"
          >
            <div className="px-4 py-4 space-y-3">
              {/* Mobile Search */}
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder={t('nav.search_placeholder', lang)}
                  className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-accent-gold/30 focus:border-accent-gold dark:bg-slate-800 dark:border-slate-600"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && searchQuery.trim()) {
                      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
                      setSearchQuery('');
                      setIsOpen(false);
                    }
                  }}
                />
              </div>

              {/* Mobile Links */}
              <div className="space-y-0.5">
                <Link to="/" onClick={() => setIsOpen(false)} className={`block px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive('/') && !isActive('/search') ? 'text-accent-gold bg-accent-gold/10 font-bold' : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'}`}>Home</Link>
                <Link to="/search" onClick={() => setIsOpen(false)} className={`block px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive('/search') ? 'text-accent-gold bg-accent-gold/10 font-bold' : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'}`}>{t('nav.browse', lang)}</Link>
                <Link to="/agents" onClick={() => setIsOpen(false)} className={`block px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive('/agents') ? 'text-accent-gold bg-accent-gold/10 font-bold' : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'}`}>{t('nav.agents', lang)}</Link>
                <Link to="/support" onClick={() => setIsOpen(false)} className={`block px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive('/support') ? 'text-accent-gold bg-accent-gold/10 font-bold' : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'}`}>{t('nav.support', lang)}</Link>
                <Link to="/post-property" onClick={() => setIsOpen(false)} className={`block px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive('/post-property') ? 'text-accent-gold bg-accent-gold/10 font-bold' : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'}`}>{t('nav.sell', lang)}</Link>
                {isAuthenticated && (
                  <>
                    <Link to="/saved" onClick={() => setIsOpen(false)} className={`block px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive('/saved') ? 'text-accent-gold bg-accent-gold/10 font-bold' : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'}`}>Saved Properties</Link>
                    <Link to="/saved-searches" onClick={() => setIsOpen(false)} className={`block px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive('/saved-searches') ? 'text-accent-gold bg-accent-gold/10 font-bold' : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'}`}>Saved Searches</Link>
                    <Link to="/chat" onClick={() => setIsOpen(false)} className={`block px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive('/chat') ? 'text-accent-gold bg-accent-gold/10 font-bold' : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'}`}>Messages</Link>
                  </>
                )}
              </div>

              <div className="h-px bg-slate-200 dark:bg-slate-700" />

              {/* Mobile Auth */}
              <div className="space-y-2">
                {isAuthenticated ? (
                  <>
                    <Link to="/profile" onClick={() => setIsOpen(false)} className={`flex items-center gap-2 w-full px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive('/profile') ? 'text-accent-gold bg-accent-gold/10 font-bold' : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'}`}>
                      <User className="w-4 h-4 text-slate-400" /> Profile
                    </Link>
                    <Link to="/post-property" onClick={() => setIsOpen(false)} className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-bold bg-gradient-gold text-primary-500 hover:shadow-md active:scale-95 transition-all">
                      <PlusCircle className="w-4 h-4" /> SELL
                    </Link>
                    <button onClick={handleSignOut} className="w-full py-2.5 rounded-xl text-sm font-medium text-slate-600 border border-slate-200 hover:bg-slate-50 hover:border-slate-300 transition-all dark:text-slate-400 dark:border-slate-600 dark:hover:bg-slate-800">Sign Out</button>
                  </>
                ) : (
                  <Link to="/auth" onClick={() => setIsOpen(false)} className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-dark hover:shadow-md active:scale-95 transition-all">
                    <LogIn className="w-4 h-4" /> {t('nav.signin', lang)}
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
