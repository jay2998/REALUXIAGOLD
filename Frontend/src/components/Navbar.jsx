import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  User,
  Crown,
  Home,
  Search,
  MessageSquare,
  PlusCircle,
  LogIn,
  Heart,
  Sun,
  Moon,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const Navbar = () => {
  const navHeightPx = 72; // keep consistent with App page offset

  const { toggleTheme, themeVariant } = useTheme();

  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const navigate = useNavigate();
  const { isAuthenticated, user, signOut } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = useMemo(
    () => [
      { name: 'Home', path: '/', icon: Home },
      { name: 'Browse', path: '/search', icon: Search },
      { name: 'Saved', path: '/saved', icon: Heart, protected: true },
      { name: 'Support', path: '/support', icon: MessageSquare },
    ],
    []
  );

  const handleSignOut = () => {
    signOut();
    setIsOpen(false);
    navigate('/');
  };

  return (
    <nav
      className={`z-50 transition-all duration-300 ${
        // web: fixed top; mobile: absolute bottom
        typeof window !== 'undefined' && window.innerWidth >= 768
          ? 'fixed top-0 left-0 right-0'
          : 'absolute bottom-0 left-0 right-0'
      } ${
        scrolled
          ? 'bg-theme-nav/85 backdrop-blur-lg border-b border-theme-border py-3'
          : 'bg-theme-nav/0 py-5'
      }`}
      style={{ height: navHeightPx }}
    >
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 h-full">
        <div className="flex items-center justify-between h-full">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group flex-shrink-0">
            <div className="w-11 h-11 bg-[#1e3a8a] rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform border-2 border-[#d4af37]">
              <Crown className="text-[#d4af37] w-6 h-6" />
            </div>
            <span className="text-2xl font-outfit font-extrabold tracking-tight">
              <span className="text-white">REALUXIA</span>
              <span className="text-[#d4af37]">GOLD</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-4 lg:gap-8 mx-4">
            {navLinks.map((link) => {
              if (link.protected && !isAuthenticated) return null;
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className="text-slate-300 hover:text-white transition-all font-medium flex items-center gap-2 whitespace-nowrap py-2 leading-relaxed"
                >
                  <link.icon className="w-4 h-4 mb-0.5" />
                  {link.name}
                </Link>
              );
            })}
          </div>

          {/* Actions */}
          <div className="hidden md:flex items-center gap-3 lg:gap-4 flex-shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              className="w-10 h-10 rounded-xl glass-card flex items-center justify-center text-theme-text hover:border-primary-500/40 transition-all"
              aria-label="Toggle theme"
            >
              {/* Icon reflects current dataset mapping inside ThemeContext; keep simple */}
              <Sun className="w-5 h-5 text-primary-500" />
            </button>

            {user?.role === 'agent' && (
              <Link
                to="/post-property"
                className="btn-secondary py-2.5 px-3 lg:px-4 text-xs lg:text-sm whitespace-nowrap"
              >
                <PlusCircle className="w-4 h-4" />
                List Property
              </Link>
            )}

            {isAuthenticated ? (
              <>
                <Link to="/profile" className="btn-secondary py-2.5 px-4 text-sm">
                  <User className="w-4 h-4" />
                  {user?.name?.split(' ')[0] || 'Profile'}
                </Link>
                <button type="button" onClick={handleSignOut} className="btn-primary py-2.5 px-6 text-sm">
                  Sign Out
                </button>
              </>
            ) : (
              <Link to="/login" className="btn-primary py-2.5 px-6 text-sm">
                <LogIn className="w-4 h-4" />
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden p-2 text-theme-text"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle navigation"
          >
            {isOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-b border-theme-border bg-theme-nav"
          >
            <div className="px-4 py-6 flex flex-col gap-4">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 text-base md:text-lg font-medium text-theme-text leading-none"
                >
                  <link.icon className="w-5 h-5 text-primary-500 shrink-0" />
                  <span className="leading-tight">{link.name}</span>
                </Link>
              ))}

              <div className="h-px bg-slate-800 my-2" />

              {user?.role === 'agent' && (
                <Link
                  to="/post-property"
                  onClick={() => setIsOpen(false)}
                  className="btn-secondary w-full"
                >
                  <PlusCircle className="w-5 h-5" />
                  List Property
                </Link>
              )}

              {isAuthenticated ? (
                <>
                  <Link
                    to="/profile"
                    onClick={() => setIsOpen(false)}
                    className="btn-secondary w-full"
                  >
                    <User className="w-5 h-5 shrink-0" />
                    <span className="leading-none">Profile</span>
                  </Link>

                  <button type="button" onClick={handleSignOut} className="btn-primary w-full">
                    Sign Out
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="btn-primary w-full"
                >
                  <LogIn className="w-5 h-5 shrink-0" />
                  <span className="leading-none">Sign In</span>
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
