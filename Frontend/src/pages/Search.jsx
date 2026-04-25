import React, { useEffect, useState, useMemo } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import PropertyCard from '../components/PropertyCard';
import SearchFilters from '../components/SearchFilters';
import { Filter, Grid, List as ListIcon, X, SearchX, RefreshCcw } from 'lucide-react';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import { getJson } from '../lib/api';

const Search = () => {
  const [viewMode, setViewMode] = useState('grid');
  const [properties, setProperties] = useState([]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [sortBy, setSortBy] = useState('Newest');
  const [searchParams, setSearchParams] = useState({
    city: 'All Cities',
    category: 'All Categories',
    purpose: 'sale',
    maxPrice: 500000000, // Default 50 Crore
    amenities: []
  });

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      try {
        // Fetches all properties; filtering is now handled on the client via useMemo
        const response = await getJson('/properties');
        if (!ignore) {
          setProperties(Array.isArray(response) && response.length > 0 ? response : []);
        }
      } catch (err) {
        console.error("Failed to fetch properties:", err);
        if (!ignore) {
          setProperties([]);
        }
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, []);

  const handleFilterChange = (field, value) => {
    setSearchParams(prev => ({ ...prev, [field]: value }));
  };


  const toggleAmenity = (amenity) => {
    setSearchParams(prev => {
      const amenities = prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity];
      return { ...prev, amenities };
    });
  };

  const resetFilters = () => {
    setSearchParams({
      city: 'All Cities',
      category: 'All Categories',
      purpose: 'sale',
      maxPrice: 500000000,
      amenities: []
    });
    setIsFilterOpen(false);
  };

  // Combined logic for filtering and sorting
  const sortedAndFilteredProperties = useMemo(() => {
    let result = properties.filter(property => {
      const matchesCity = searchParams.city === 'All Cities' || property.city === searchParams.city;
      const matchesCategory = searchParams.category === 'All Categories' || property.category === searchParams.category;
      const matchesPurpose = property.type === searchParams.purpose;
      
      const parsePrice = (p) => {
        if (typeof p === 'number') return p;
        if (!p) return 0;
        const val = parseFloat(p.replace(/[^0-9.]/g, ''));
        if (p.toLowerCase().includes('crore')) return val * 10000000;
        if (p.toLowerCase().includes('lakh')) return val * 100000;
        return val;
      };

      const numericPrice = parsePrice(property.price);
      const matchesPrice = numericPrice <= searchParams.maxPrice;

      return matchesCity && matchesCategory && matchesPurpose && matchesPrice;
    });

    if (sortBy === 'Price: Low to High') {
      result.sort((a, b) => {
        const pa = parseFloat(a.price.replace(/[^0-9.]/g, '')) || 0;
        const pb = parseFloat(b.price.replace(/[^0-9.]/g, '')) || 0;
        return pa - pb;
      });
    } else if (sortBy === 'Price: High to Low') {
      result.sort((a, b) => {
        const pa = parseFloat(a.price.replace(/[^0-9.]/g, '')) || 0;
        const pb = parseFloat(b.price.replace(/[^0-9.]/g, '')) || 0;
        return pb - pa;
      });
    }
    
    return result;
  }, [properties, searchParams, sortBy]);

  return (
    <div className="min-h-screen bg-[#030712]">
      <Navbar />
      
      <main className="pt-28 pb-20 max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
        {/* Mobile Filter Trigger */}
        <button 
          onClick={() => setIsFilterOpen(true)}
          className="lg:hidden fixed bottom-6 right-6 z-[100] bg-primary-600 text-white p-4 rounded-full shadow-2xl flex items-center gap-2 font-bold hover:scale-105 active:scale-95 transition-all"
        >
          <Filter size={20} />
          Filters
        </button>

        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Filters Sidebar */}
          <aside className={`
            fixed inset-0 z-[110] bg-[#030712] p-6 overflow-y-auto lg:relative lg:inset-auto lg:z-0 lg:p-0 lg:bg-transparent lg:w-80 shrink-0 transition-all duration-300
            ${isFilterOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
            ${isFilterOpen ? 'block' : 'hidden lg:block'}
          `}>
            <div className="sticky top-28 space-y-6 pb-24 lg:pb-0">
              <div className="flex items-center justify-between lg:mb-2">
                <h2 className="text-2xl lg:text-xl font-bold text-white flex items-center gap-2">
                  <Filter className="w-5 h-5 text-primary-500" />
                  Filters
                </h2>
                <div className="flex items-center gap-4">
                  <button 
                    onClick={resetFilters}
                    className="text-sm text-primary-400 hover:text-primary-300 font-medium"
                  >
                    Reset All
                  </button>
                  <button 
                    onClick={() => setIsFilterOpen(false)}
                    className="lg:hidden text-slate-400 hover:text-white"
                  >
                    <X size={24} />
                  </button>
                </div>
              </div>
              
              <SearchFilters 
                filters={searchParams} 
                onChange={handleFilterChange} 
              />
              
              <div className="glass-card p-6 rounded-2xl">
                <h3 className="text-white font-bold mb-4">Price Range</h3>
                <div className="space-y-4">
                  <input 
                    type="range" 
                    min="0"
                    max="500000000"
                    step="1000000"
                    value={searchParams.maxPrice}
                    onChange={(e) => handleFilterChange('maxPrice', parseInt(e.target.value))}
                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-primary-600" 
                  />
                  <div className="flex justify-between text-sm text-slate-400">
                    <span>Rs. 0</span>
                    <span className="text-primary-400 font-bold">
                      Up to {searchParams.maxPrice >= 10000000 ? `${(searchParams.maxPrice / 10000000).toFixed(1)} Cr` : `${(searchParams.maxPrice / 100000).toFixed(0)} Lakh`}
                    </span>
                  </div>
                </div>
              </div>

              <div className="glass-card p-6 rounded-2xl">
                <h3 className="text-white font-bold mb-4">Amenities</h3>
                <div className="space-y-3">
                  {['Security', 'Pool', 'Gym', 'Parking', 'Gas'].map(item => (
                    <label key={item} className="flex items-center gap-3 cursor-pointer group">
                      <div className="w-5 h-5 rounded border border-slate-700 flex items-center justify-center group-hover:border-primary-500 transition-colors">
                        <div className="w-2.5 h-2.5 rounded-sm bg-primary-500 opacity-0 group-has-[:checked]:opacity-100" />
                      </div>
                      <input 
                        type="checkbox" 
                        className="hidden" 
                        checked={searchParams.amenities.includes(item)}
                        onChange={() => toggleAmenity(item)}
                      />
                      <span className="text-slate-400 group-hover:text-slate-200 transition-colors text-sm">{item}</span>
                    </label>
                  ))}
                </div>
              </div>

              <button 
                onClick={() => setIsFilterOpen(false)}
                className="lg:hidden btn-primary w-full py-4 rounded-2xl shadow-xl shadow-primary-600/20"
              >
                Apply Filters
              </button>
            </div>
          </aside>

          {/* Overlay for mobile sidebar */}
          {isFilterOpen && (
            <div 
              className="fixed inset-0 bg-black/80 backdrop-blur-md z-[105] lg:hidden"
              onClick={() => setIsFilterOpen(false)}
            />
          )}

          {/* Results Area */}
          <div className="flex-1">
            <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
              <h1 className="text-2xl font-bold text-white">
                <span className="text-primary-500">{sortedAndFilteredProperties.length}</span> Properties found
              </h1>
              
              <div className="flex items-center gap-4">
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-1 flex items-center">
                  <button 
                    onClick={() => setViewMode('grid')}
                    className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-primary-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                  >
                    <Grid size={20} />
                  </button>
                  <button 
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-primary-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                  >
                    <ListIcon size={20} />
                  </button>
                </div>
                
                <select 
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-slate-900 border border-slate-800 text-slate-300 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary-500"
                >
                  <option>Sort by: Newest</option>
                  <option>Price: Low to High</option>
                  <option>Price: High to Low</option>
                </select>
              </div>
            </div>

            <div className={`grid gap-8 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}>
              <AnimatePresence mode='wait'>
                {sortedAndFilteredProperties.length > 0 ? (
                  <LayoutGroup>
                    {sortedAndFilteredProperties.map((property, idx) => (
                      <motion.div
                        key={property.id}
                        layout
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.2 }}
                      >
                        <PropertyCard property={property} horizontal={viewMode === 'list'} />
                      </motion.div>
                    ))}
                  </LayoutGroup>
                ) : (
                  <motion.div 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    className="col-span-full py-20 flex flex-col items-center justify-center text-slate-500 bg-slate-900/20 rounded-3xl border-2 border-dashed border-slate-800"
                  >
                    <SearchX size={48} className="mb-4 text-slate-700" />
                    <p className="text-xl font-medium text-slate-400">No properties match your filters</p>
                    <button onClick={resetFilters} className="mt-4 flex items-center gap-2 text-primary-500 hover:text-primary-400 transition-colors">
                      <RefreshCcw size={16} /> Reset all filters
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Pagination */}
            <div className="mt-16 flex justify-center items-center gap-2">
              <button className="w-10 h-10 rounded-xl glass-card flex items-center justify-center text-slate-400 hover:bg-slate-800 transition-colors">1</button>
              <button className="w-10 h-10 rounded-xl bg-primary-600 text-white flex items-center justify-center font-bold">2</button>
              <button className="w-10 h-10 rounded-xl glass-card flex items-center justify-center text-slate-400 hover:bg-slate-800 transition-colors">3</button>
            </div>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
};

// Update PropertyCard to support horizontal layout if needed
// Note: I'll leave it for now as Grid is standard, but the prop is there.

export default Search;
