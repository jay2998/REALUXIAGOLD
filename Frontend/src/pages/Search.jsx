import React, { useEffect, useState, useMemo, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import PropertyCard from '../components/PropertyCard';
import SearchFilters from '../components/SearchFilters';
// import PropertyMap from '../components/PropertyMap'; // Assuming this exists or will be created
import { PropertyCardSkeleton } from '../components/LoadingSkeleton';
import { Filter, Grid, List as ListIcon, X, SearchX, RefreshCcw, TrendingUp, Map as MapIcon, MapPin } from 'lucide-react';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import { getJson } from '../lib/api';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';

const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [viewMode, setViewMode] = useState('grid');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [sortBy, setSortBy] = useState('Featured');
  const loadMoreRef = useRef(null);

  // Filters state synced with URL
  const [filters, setFilters] = useState({
    city: searchParams.get('city') || 'All Cities',
    category: searchParams.get('category') || 'All Categories',
    type: searchParams.get('type') || 'sale',
    maxPrice: searchParams.get('maxPrice') ? parseInt(searchParams.get('maxPrice')) : 500000000,
    amenities: searchParams.get('amenities') ? searchParams.get('amenities').split(',') : [],
    beds: searchParams.get('beds') || 'Any',
    baths: searchParams.get('baths') || 'Any',
    location: searchParams.get('location') || '',
    q: searchParams.get('q') || '',
    minPrice: searchParams.get('minPrice') || '',
  });

  // Build query string for backend from filters
  const buildQueryString = (f) => {
    const params = new URLSearchParams();
    if (f.city && f.city !== 'All Cities') params.set('city', f.city);
    if (f.category && f.category !== 'All Categories') params.set('category', f.category);
    if (f.type && f.type !== 'all') params.set('type', f.type);
    if (f.beds && f.beds !== 'Any') params.set('beds', f.beds === '5+' ? '5' : f.beds);
    if (f.baths && f.baths !== 'Any') params.set('baths', f.baths === '4+' ? '4' : f.baths);
    if (f.minPrice) params.set('minPrice', f.minPrice);
    if (f.maxPrice && f.maxPrice < 500000000) params.set('maxPrice', f.maxPrice);
    if (f.amenities && f.amenities.length > 0) params.set('amenities', f.amenities.join(','));
    if (f.location) params.set('location', f.location);
    if (f.q) params.set('q', f.q);
    return params.toString();
  };

  // Fetch properties using TanStack Query with Infinite Scroll
  const { 
    data, 
    fetchNextPage, 
    hasNextPage, 
    isFetchingNextPage, 
    isLoading: loading 
  } = useInfiniteQuery({
    queryKey: ['properties', filters],
    queryFn: ({ pageParam = 1 }) => {
      const qs = buildQueryString(filters);
      return getJson(`/properties?${qs}&page=${pageParam}&limit=20`);
    },
    getNextPageParam: (lastPage, allPages) => {
      return lastPage.length === 20 ? allPages.length + 1 : undefined;
    },
    initialPageParam: 1,
  });

  const properties = data?.pages.flat() || [];

  // Lazy loading observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 }
    );

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }

    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Sync filters back to URL
  useEffect(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value && value !== 'Any' && value !== 'All Cities' && value !== 'All Categories' && value !== '') {
        if (Array.isArray(value)) {
          if (value.length > 0) params.set(key, value.join(','));
        } else if (key === 'maxPrice' && value === 500000000) {
          // Skip default max price
        } else {
          params.set(key, String(value));
        }
      }
    });
    setSearchParams(params, { replace: true });
  }, [JSON.stringify(filters)]);

  // Logic for pre-fetching property details on hover
  const prefetchProperty = (id) => {
    queryClient.prefetchQuery({
      queryKey: ['property', String(id)],
      queryFn: () => getJson(`/properties/${id}`),
      staleTime: 1000 * 60 * 5,
    });
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const toggleAmenity = (amenity) => {
    setFilters(prev => {
      const amenities = prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity];
      return { ...prev, amenities };
    });
  };

  const resetFilters = () => {
    setFilters({
      city: 'All Cities',
      category: 'All Categories',
      type: 'sale',
      maxPrice: 500000000,
      amenities: [],
      beds: 'Any',
      baths: 'Any',
      location: '',
      q: '',
      minPrice: '',
    });
    setIsFilterOpen(false);
  };

  // Client-side sorting only (filtering is server-side)
  const sortedProperties = useMemo(() => {
    let result = [...properties];
    if (sortBy === 'Featured') {
      result.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
    } else if (sortBy === 'Price: Low to High') {
      result.sort((a, b) => {
        return (a.price || 0) - (b.price || 0);
      });
    } else if (sortBy === 'Price: High to Low') {
      result.sort((a, b) => {
        return (b.price || 0) - (a.price || 0);
      });
    } else if (sortBy === 'Newest') {
      result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    return result;
  }, [properties, sortBy]);

  const amenityOptions = ['Security', 'Pool', 'Gym', 'Parking', 'Gas', 'Electricity', 'Water', 'Garden'];

  return (
    <div className="min-h-screen bg-theme-bg relative overflow-hidden">
      {/* Background orbs */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute -top-48 left-1/3 w-96 h-96 bg-orb-primary rounded-full" />
        <div className="absolute -bottom-48 -right-48 w-96 h-96 bg-orb-gold rounded-full" />
      </div>
      <Navbar />
      
      <main className="pt-28 pb-20 max-w-7xl mx-auto px-4 md:px-6 lg:px-8 relative z-10">
        {/* Mobile Filter Trigger */}
        <button 
          onClick={() => setIsFilterOpen(true)}
          className="lg:hidden fixed bottom-6 right-6 z-50 bg-primary-600 text-white p-4 rounded-full shadow-2xl flex items-center gap-2 font-bold hover:scale-105 active:scale-95 transition-all"
        >
          <Filter size={20} />
          Filters
        </button>

        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Filters Sidebar */}
          <aside className={`
            fixed inset-0 z-[110] bg-white p-6 overflow-y-auto lg:relative lg:inset-auto lg:z-0 lg:p-0 lg:bg-transparent lg:w-80 shrink-0 transition-all duration-300
            ${isFilterOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
            ${isFilterOpen ? 'block' : 'hidden lg:block'}
          `}>
            <div className="sticky top-28 space-y-6 pb-24 lg:pb-0">
              <div className="flex items-center justify-between lg:mb-2">
                <h2 className="text-2xl lg:text-xl font-bold text-theme-text flex items-center gap-2">
                  <Filter className="w-5 h-5 text-primary-500" />
                  Filters
                </h2>
                <div className="flex items-center gap-4">
                  <button 
                    onClick={resetFilters}
                    className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                  >
                    Reset All
                  </button>
                  <button 
                    onClick={() => setIsFilterOpen(false)}
                    className="lg:hidden text-slate-500 hover:text-slate-800"
                  >
                    <X size={24} />
                  </button>
                </div>
              </div>
              
              <div className="hidden lg:block">
                <SearchFilters 
                  filters={filters} 
                  onChange={handleFilterChange} 
                />
              </div>
              
              <div className="bg-white/60 backdrop-blur-xl border border-slate-200 p-6 rounded-2xl">
                <h3 className="text-theme-text font-bold mb-4">Price Range</h3>
                <div className="space-y-4">
                  <input 
                    type="range" 
                    min="0"
                    max="500000000"
                    step="1000000"
                    value={filters.maxPrice}
                    onChange={(e) => handleFilterChange('maxPrice', parseInt(e.target.value))}
                    className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary-600" 
                  />
                  <div className="flex justify-between text-sm text-theme-text">
                    <span>Rs. 0</span>
                    <span className="text-primary-600 font-bold">
                      Up to {filters.maxPrice >= 10000000 ? `${(filters.maxPrice / 10000000).toFixed(1)} Cr` : `${(filters.maxPrice / 100000).toFixed(0)} Lakh`}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white/60 backdrop-blur-xl border border-slate-200 p-6 rounded-2xl">
                <h3 className="text-theme-text font-bold mb-4">Amenities</h3>
                <div className="grid grid-cols-2 gap-3">
                  {amenityOptions.map(item => (
                    <label key={item} className="flex items-center gap-3 cursor-pointer group">
                      <div className="w-5 h-5 rounded border border-slate-300 flex items-center justify-center group-hover:border-primary-500 transition-colors">
                        <div className={`w-2.5 h-2.5 rounded-sm bg-primary-500 transition-opacity ${filters.amenities.includes(item) ? 'opacity-100' : 'opacity-0'}`} />
                      </div>
                      <input 
                        type="checkbox" 
                        className="hidden" 
                        checked={filters.amenities.includes(item)}
                        onChange={() => toggleAmenity(item)}
                      />
                      <span className="text-slate-600 group-hover:text-slate-900 transition-colors text-sm">{item}</span>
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
            {/* Sticky Top Filter Component */}
            <div className="sticky top-28 z-40 mb-8 hidden lg:block">
              <div className="bg-white/80 backdrop-blur-xl border border-slate-200 p-4 rounded-2xl shadow-sm">
                <SearchFilters filters={filters} onChange={handleFilterChange} horizontal={true} />
              </div>
            </div>

            <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
              <h1 className="text-xl font-bold text-theme-text">
                {loading ? (
                  <span className="text-primary-600">Loading...</span>
                ) : (
                  <>
                    <span className="text-primary-600">{sortedProperties.length}</span> Properties found
                  </>
                )}
              </h1>
              
              <div className="flex items-center gap-4">
                <div className="bg-slate-100 border border-slate-200 rounded-xl p-1 flex items-center">
                  <button 
                    onClick={() => setViewMode('grid')}
                    className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-primary-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    <Grid size={18} />
                  </button>
                  <button 
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-primary-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    <ListIcon size={18} />
                  </button>
                  <button 
                    onClick={() => setViewMode('map')}
                    className={`p-2 rounded-lg transition-all ${viewMode === 'map' ? 'bg-primary-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    <MapIcon size={18} />
                  </button>
                </div>
                
                <select 
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-white border border-slate-200 text-slate-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm"
                >
                  <option value="Featured">Featured</option>
                  <option value="Newest">Newest</option>
                  <option value="Price Low">Price: Low to High</option>
                  <option value="Price High">Price: High to Low</option>
                </select>
            </div>

            {/* Active Filter Chips */}
            <div className="flex flex-wrap gap-2 mb-6">
              {filters.city !== 'All Cities' && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary-600/10 border border-primary-600/20 text-primary-700 text-xs font-medium">
                  {filters.city}
                  <button onClick={() => handleFilterChange('city', 'All Cities')}><X size={12} /></button>
                </span>
              )}
              {filters.category !== 'All Categories' && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary-600/10 border border-primary-600/20 text-primary-700 text-xs font-medium">
                  {filters.category}
                  <button onClick={() => handleFilterChange('category', 'All Categories')}><X size={12} /></button>
                </span>
              )}
              {filters.type && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary-600/10 border border-primary-600/20 text-primary-700 text-xs font-medium capitalize">
                  For {filters.type}
                  <button onClick={() => handleFilterChange('type', 'sale')}><X size={12} /></button>
                </span>
              )}
              {filters.amenities.map(a => (
                <span key={a} className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary-600/10 border border-primary-600/20 text-primary-700 text-xs font-medium">
                  {a}
                  <button onClick={() => toggleAmenity(a)}><X size={12} /></button>
                </span>
              ))}
            </div>

            <div className={viewMode === 'map' ? 'h-[70vh] rounded-3xl overflow-hidden border border-slate-200' : 'grid gap-8 ' + (viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1')}>
              <AnimatePresence mode='wait'>
                {viewMode === 'map' ? (
                   <div className="w-full h-full bg-slate-100 flex items-center justify-center text-slate-500 rounded-3xl">
                     <MapPin size={48} className="mb-4 animate-bounce" />
                     <p>Map View coming soon with LocationIQ integration</p>
                   </div>
                ) : loading ? (
                  <>
                    {[...Array(4)].map((_, i) => (
                      <PropertyCardSkeleton key={i} horizontal={viewMode === 'list'} />
                    ))}
                  </>
                ) : sortedProperties.length > 0 ? (
                  <LayoutGroup>
                    {sortedProperties.map((property) => (
                      <motion.div
                        key={property.id}
                        layout
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.2 }}
                        onMouseEnter={() => prefetchProperty(property.id)}
                      >
                        <PropertyCard property={property} horizontal={viewMode === 'list'} />
                      </motion.div>
                    ))}
                  </LayoutGroup>
                ) : (
                  <motion.div 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    className="col-span-1 md:col-span-2 py-16 sm:py-20 flex flex-col items-center justify-center text-slate-500 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200"
                  >
                    <SearchX size={48} className="mb-4 text-slate-300" />
                    <p className="text-xl font-medium text-theme-text">No properties match your filters</p>
                    <p className="text-sm text-theme-text mt-2 mb-6">Try adjusting your search criteria or browse all listings.</p>
                    <div className="flex gap-3">
                      <button onClick={resetFilters} className="flex items-center gap-2 text-primary-600 hover:text-primary-700 transition-colors btn-secondary">
                        <RefreshCcw size={16} /> Reset all filters
                      </button>
                      <button onClick={() => navigate('/')} className="btn-primary">
                        Back to Home
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Loading More / Intersection Target */}
            {(hasNextPage || isFetchingNextPage) && (
              <div ref={loadMoreRef} className="py-12 flex justify-center">
                <div className="flex items-center gap-3 text-primary-500 font-medium">
                  <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                  Loading more properties...
                </div>
              </div>
            )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default SearchPage;
