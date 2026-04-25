import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, User, Crown, Home, Search, MessageSquare, PlusCircle, LogIn } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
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

  const navLinks = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'Browse', path: '/search', icon: Search },
    { name: 'Support', path: '/support', icon: MessageSquare },
  ];

  const handleSignOut = () => {
    signOut();
    setIsOpen(false);
    navigate('/');
  };

  return (
    <nav 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-[#030712]/80 backdrop-blur-lg border-b border-slate-800/50 py-3' : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-11 h-11 bg-[#1e3a8a] rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform border-2 border-[#d4af37]">
              <Crown className="text-[#d4af37] w-6 h-6" />
            </div>
            <span className="text-2xl font-outfit font-extrabold tracking-tight">
              <span className="text-white">REALUXIA</span>
              <span className="text-[#d4af37]">GOLD</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link 
                key={link.name} 
                to={link.path}
                className="text-slate-300 hover:text-white transition-colors font-medium flex items-center gap-1.5"
              >
                <link.icon className="w-4 h-4" />
                {link.name}
              </Link>
            ))}
          </div>

          {/* Actions */}
          <div className="hidden md:flex items-center gap-4">
            {user?.role === 'agent' && (
              <Link to="/post-property" className="btn-secondary py-2 px-4 text-sm">
                <PlusCircle className="w-4 h-4" />
                List Property
              </Link>
            )}
            {isAuthenticated ? (
              <>
                <Link to="/profile" className="btn-secondary py-2 px-4 text-sm">
                  <User className="w-4 h-4" />
                  {user?.name?.split(' ')[0] || 'Profile'}
                </Link>
                <button type="button" onClick={handleSignOut} className="btn-primary py-2 px-6 text-sm">
                  Sign Out
                </button>
              </>
            ) : (
              <Link to="/login" className="btn-primary py-2 px-6 text-sm">
                <LogIn className="w-4 h-4" />
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden p-2 text-slate-300"
            onClick={() => setIsOpen(!isOpen)}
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
            className="md:hidden bg-[#030712] border-b border-slate-800"
          >
            <div className="px-4 py-6 flex flex-col gap-4">
              {navLinks.map((link) => (
                <Link 
                  key={link.name} 
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 text-lg font-medium text-slate-300"
                >
                  <link.icon className="w-5 h-5 text-primary-500" />
                  {link.name}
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
                    <User className="w-5 h-5" />
                    Profile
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
                  <LogIn className="w-5 h-5" />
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
