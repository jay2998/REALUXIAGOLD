import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Menu, X, User, Crown, Home, Search, MessageSquare,
  PlusCircle, LogIn, Heart, MessageCircle,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

import { useAuth } from '../context/AuthContext';

const Navbar = () => {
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
      { name: 'Chat', path: '/chat', icon: MessageCircle, protected: true },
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
      className={`z-50 fixed top-0 left-0 right-0 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-lg border-b border-slate-200 shadow-sm py-3'
          : 'bg-white/80 py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 h-full">
        <div className="flex items-center justify-between h-full">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group flex-shrink-0 min-w-0">
            <div className="w-10 h-10 bg-gradient-to-br from-accent-gold to-yellow-600 rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
              <Crown className="text-white w-5 h-5" />
            </div>
            <span className="text-sm sm:text-lg md:text-xl font-outfit font-extrabold tracking-tight whitespace-nowrap">
              <span className="text-slate-800">REALUXIA</span>
              <span className="text-accent-gold">GOLD</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center justify-center flex-1 min-w-0">
            <div className="flex items-center gap-0.5 lg:gap-1 flex-nowrap overflow-hidden">
              {navLinks.map((link) => {
                if (link.protected && !isAuthenticated) return null;
                return (
                  <Link
                    key={link.name}
                    to={link.path}
                    className="text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-all font-medium flex items-center gap-1.5 lg:gap-2 px-2 lg:px-3.5 py-2 rounded-xl text-sm whitespace-nowrap"
                  >
                    <link.icon className="w-[18px] h-[18px] shrink-0 text-slate-500" />
                    <span>{link.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="hidden md:flex items-center gap-2 lg:gap-3 flex-shrink-0">

            {user?.role?.toUpperCase() === 'AGENT' && (
              <Link
                to="/post-property"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-accent-gold/10 text-accent-gold hover:bg-accent-gold/20 border border-accent-gold/20 transition-all"
              >
                <PlusCircle className="w-[18px] h-[18px]" />
                <span className="leading-none">List Property</span>
              </Link>
            )}

            {isAuthenticated ? (
              <>
                <Link to="/profile" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-all">
                  <User className="w-[18px] h-[18px] text-slate-500" />
                  <span className="max-w-[100px] truncate leading-none">{user?.name?.split(' ')[0] || 'Profile'}</span>
                </Link>
                <button type="button" onClick={handleSignOut} className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-all shadow-sm border border-slate-200">
                  Sign Out
                </button>
              </>
            ) : (
              <Link to="/login" className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold bg-accent-gold text-white hover:bg-yellow-600 transition-all shadow-sm shadow-accent-gold/20">
                <LogIn className="w-[18px] h-[18px]" />
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden p-2 text-slate-800 shrink-0"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle navigation"
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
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
            className="md:hidden border-b border-slate-200 bg-white shadow-lg"
          >
            <div className="px-4 py-4 mt-2 flex flex-col gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 py-2 px-2.5 rounded-xl text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-all"
                >
                  <link.icon className="w-5 h-5 text-accent-gold shrink-0" />
                  <span>{link.name}</span>
                </Link>
              ))}

              <div className="h-px bg-slate-200 my-2" />

              {user?.role?.toUpperCase() === 'AGENT' && (
                <Link
                  to="/post-property"
                  onClick={() => setIsOpen(false)}
                  className="inline-flex items-center justify-center gap-2 py-2 px-2.5 rounded-xl text-sm font-semibold bg-accent-gold/10 text-accent-gold border border-accent-gold/20"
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
                    className="inline-flex items-center gap-3 py-2 px-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 transition-all"
                  >
                    <User className="w-5 h-5 text-accent-gold shrink-0" />
                    Profile
                  </Link>
                  <button type="button" onClick={handleSignOut} className="inline-flex items-center justify-center gap-2 py-2 px-2.5 rounded-xl text-sm font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-all border border-slate-200">
                    Sign Out
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="inline-flex items-center justify-center gap-2 py-2 px-2.5 rounded-xl text-sm font-semibold bg-accent-gold text-white"
                >
                  <LogIn className="w-5 h-5 shrink-0" />
                  Sign In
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
