import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, PlusCircle, User, LogIn, Heart, MessageCircle, Menu, X, Crown } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { isAuthenticated, user, signOut } = useAuth();

  const handleSearch = (e) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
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

  return (
    <nav className="z-50 fixed top-0 left-0 right-0 bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent-gold to-yellow-600 flex items-center justify-center shadow-sm group-hover:shadow-md group-hover:scale-105 transition-all">
              <Crown className="w-5 h-5 text-white" />
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-extrabold tracking-tight text-primary-500">
                REALUXIA
              </span>
              <span className="text-lg font-extrabold tracking-tight text-accent-gold">
                GOLD
              </span>
            </div>
          </Link>

          {/* Search Bar */}
          <div className="hidden md:flex flex-1 max-w-lg mx-8">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearch}
                placeholder="Search properties by location, city, or type..."
                className="w-full h-10 pl-10 pr-4 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-accent-teal focus:border-accent-teal focus:bg-white transition-all"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="hidden md:flex items-center gap-2 shrink-0">
            <Link to="/search" className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isActive('/search') ? 'text-accent-teal bg-accent-teal/5 font-bold' : 'text-slate-600 hover:bg-slate-100'}`}>
              Browse
            </Link>
            <Link to="/support" className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isActive('/support') ? 'text-accent-teal bg-accent-teal/5 font-bold' : 'text-slate-600 hover:bg-slate-100'}`}>
              Support
            </Link>

            {isAuthenticated && (
              <>
                <Link to="/saved" className={`p-2 rounded-lg transition-colors ${isActive('/saved') ? 'text-accent-teal bg-accent-teal/5' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'}`} title="Saved Properties">
                  <Heart className="w-5 h-5" />
                </Link>
                <Link to="/chat" className={`p-2 rounded-lg transition-colors ${isActive('/chat') ? 'text-accent-teal bg-accent-teal/5' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'}`} title="Messages">
                  <MessageCircle className="w-5 h-5" />
                </Link>
              </>
            )}

            <Link to="/post-property" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-bold bg-accent-teal text-primary-500 hover:shadow-md transition-all">
              <PlusCircle className="w-4 h-4" />
              SELL
            </Link>

            {isAuthenticated ? (
              <Link to="/profile" className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isActive('/profile') ? 'text-accent-teal bg-accent-teal/5 font-bold' : 'text-slate-600 hover:bg-slate-100'}`}>
                <User className="w-4 h-4" />
                <span className="max-w-[80px] truncate">{user?.name?.split(' ')[0] || 'Profile'}</span>
              </Link>
            ) : (
              <Link to="/auth" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-bold text-white bg-primary-500 hover:bg-primary-600 transition-colors">
                <LogIn className="w-4 h-4" />
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile Toggle */}
          <button className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors" onClick={() => setIsOpen(!isOpen)} aria-label="Toggle menu">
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
            className="md:hidden border-t border-slate-200 bg-white shadow-lg"
          >
            <div className="px-4 py-4 space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search properties..."
                  className="w-full h-10 pl-10 pr-4 rounded-lg border border-slate-200 bg-slate-50 text-sm"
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
              <div className="space-y-1">
                <Link to="/" onClick={() => setIsOpen(false)} className={`block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive('/') && !isActive('/search') ? 'text-accent-teal bg-accent-teal/5 font-bold' : 'text-slate-700 hover:bg-slate-100'}`}>Home</Link>
                <Link to="/search" onClick={() => setIsOpen(false)} className={`block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive('/search') ? 'text-accent-teal bg-accent-teal/5 font-bold' : 'text-slate-700 hover:bg-slate-100'}`}>Browse Properties</Link>
                <Link to="/support" onClick={() => setIsOpen(false)} className={`block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive('/support') ? 'text-accent-teal bg-accent-teal/5 font-bold' : 'text-slate-700 hover:bg-slate-100'}`}>Support</Link>
                <Link to="/post-property" onClick={() => setIsOpen(false)} className={`block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive('/post-property') ? 'text-accent-teal bg-accent-teal/5 font-bold' : 'text-slate-700 hover:bg-slate-100'}`}>List Property</Link>
                {isAuthenticated && (
                  <>
                    <Link to="/saved" onClick={() => setIsOpen(false)} className={`block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive('/saved') ? 'text-accent-teal bg-accent-teal/5 font-bold' : 'text-slate-700 hover:bg-slate-100'}`}>Saved Properties</Link>
                    <Link to="/chat" onClick={() => setIsOpen(false)} className={`block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive('/chat') ? 'text-accent-teal bg-accent-teal/5 font-bold' : 'text-slate-700 hover:bg-slate-100'}`}>Messages</Link>
                  </>
                )}
              </div>
              <div className="h-px bg-slate-200" />
              <div className="space-y-2">
                {isAuthenticated ? (
                  <>
                    <Link to="/profile" onClick={() => setIsOpen(false)} className={`flex items-center gap-2 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive('/profile') ? 'text-accent-teal bg-accent-teal/5 font-bold' : 'text-slate-700 hover:bg-slate-100'}`}>
                      <User className="w-4 h-4 text-slate-400" /> Profile
                    </Link>
                    <Link to="/post-property" onClick={() => setIsOpen(false)} className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg text-sm font-bold bg-accent-teal text-primary-500">
                      <PlusCircle className="w-4 h-4" /> SELL
                    </Link>
                    <button onClick={handleSignOut} className="w-full py-2.5 rounded-lg text-sm font-medium text-slate-600 border border-slate-200 hover:bg-slate-50 transition-colors">Sign Out</button>
                  </>
                ) : (
                  <Link to="/auth" onClick={() => setIsOpen(false)} className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg text-sm font-bold text-white bg-primary-500">
                    <LogIn className="w-4 h-4" /> Sign In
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
