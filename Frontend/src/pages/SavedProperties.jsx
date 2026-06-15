import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart, Home, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getJson } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import PropertyCard from '../components/PropertyCard';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { PropertyCardSkeleton } from '../components/LoadingSkeleton';

const SavedProperties = () => {
  useEffect(() => { document.title = 'Saved Properties | REALUXIA GOLD'; }, []);
  const { token } = useAuth();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSaved = async () => {
      try {
        const data = await getJson('/properties/saved', token);
        setProperties(data);
      } catch (err) {
        console.error('Failed to fetch saved properties:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSaved();
  }, [token]);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="pt-32 pb-12 px-4 relative z-10">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 bg-primary-600/20 rounded-2xl flex items-center justify-center border border-[#d4af37]/30">
            <Heart className="text-[#d4af37] w-6 h-6 fill-[#d4af37]" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">My Wishlist</h1>
            <p className="text-slate-800 text-sm">Properties you&apos;ve saved for later</p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => <PropertyCardSkeleton key={i} />)}
          </div>
        ) : properties.length > 0 ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {properties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </motion.div>
        ) : (
          <div className="glass-card rounded-3xl p-12 text-center border-dashed border-slate-200">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Home className="text-slate-400 w-10 h-10" />
            </div>
            <h2 className="text-xl font-bold text-slate-800 mb-2">No saved properties yet</h2>
            <p className="text-slate-800 mb-8 max-w-md mx-auto">
              Start browsing Pakistan&apos;s most premium listings and click the heart icon to save them here.
            </p>
            <Link to="/search" className="btn-primary inline-flex items-center gap-2 px-8 py-3">
              Browse Properties
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
      </main>
      <Footer />
    </div>
  );
};

export default SavedProperties;