import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Search, BookmarkPlus, Trash2, Clock, ExternalLink, SearchX, MapPin, Home, Tag } from 'lucide-react';
import { motion } from 'framer-motion';

const STORAGE_KEY = 'realuxia_saved_searches';

const formatFilterLabel = (filters) => {
  const parts = [];
  if (filters.city && filters.city !== 'All Cities') parts.push(filters.city);
  if (filters.category && filters.category !== 'All Categories') parts.push(filters.category);
  if (filters.type) parts.push(`For ${filters.type}`);
  if (filters.location) parts.push(filters.location);
  if (filters.q) parts.push(`"${filters.q}"`);
  if (filters.beds && filters.beds !== 'Any') parts.push(`${filters.beds}+ Beds`);
  return parts.join(' · ') || 'All Properties';
};

const SavedSearches = () => {
  useEffect(() => { document.title = 'Saved Searches | REALUXIA GOLD'; }, []);
  const navigate = useNavigate();

  const [searches, setSearches] = useState([]);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      setSearches(stored);
    } catch { setSearches([]); }
  }, []);

  const handleDelete = (id) => {
    const updated = searches.filter(s => s.id !== id);
    setSearches(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const handleClearAll = () => {
    setSearches([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  const handleApply = (filters) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value && value !== 'Any' && value !== 'All Cities' && value !== 'All Categories' && value !== 500000000) {
        if (Array.isArray(value)) {
          if (value.length > 0) params.set(key, value.join(','));
        } else {
          params.set(key, String(value));
        }
      }
    });
    navigate(`/search?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="pt-28 pb-20 max-w-4xl mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-800">Saved Searches</h1>
            <p className="text-slate-500 mt-1">Quickly access your saved property filters.</p>
          </div>
          {searches.length > 0 && (
            <button onClick={handleClearAll} className="btn-danger text-sm py-2 px-4">
              <Trash2 className="w-4 h-4" /> Clear All
            </button>
          )}
        </div>

        {searches.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-200">
            <BookmarkPlus className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-700 mb-2">No saved searches yet</h3>
            <p className="text-sm text-slate-500 mb-6">Save a search from the results page to come back to it anytime.</p>
            <button onClick={() => navigate('/search')} className="btn-primary">
              <Search className="w-4 h-4" /> Browse Properties
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {searches.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-all duration-200"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-slate-800 mb-1.5 truncate">{item.label}</h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1.5 mb-3">
                      <Clock className="w-3 h-3" />
                      Saved {new Date(item.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {item.filters?.city && item.filters.city !== 'All Cities' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent-gold/10 text-accent-gold-dark text-[10px] font-medium">
                          <MapPin className="w-2.5 h-2.5" /> {item.filters.city}
                        </span>
                      )}
                      {item.filters?.category && item.filters.category !== 'All Categories' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent-gold/10 text-accent-gold-dark text-[10px] font-medium">
                          <Home className="w-2.5 h-2.5" /> {item.filters.category}
                        </span>
                      )}
                      {item.filters?.type && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent-gold/10 text-accent-gold-dark text-[10px] font-medium capitalize">
                          <Tag className="w-2.5 h-2.5" /> {item.filters.type}
                        </span>
                      )}
                      {item.filters?.beds && item.filters.beds !== 'Any' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent-gold/10 text-accent-gold-dark text-[10px] font-medium">
                          {item.filters.beds}+ Beds
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button onClick={() => handleApply(item.filters)} className="btn-primary text-sm py-2 px-4">
                      <ExternalLink className="w-3.5 h-3.5" /> Apply
                    </button>
                    <button onClick={() => handleDelete(item.id)} className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-all" title="Delete">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default SavedSearches;
