import React, { useEffect, useState, useMemo, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import PropertyCard from '../components/PropertyCard';
import SearchFilters from '../components/SearchFilters';
import { PropertyCardSkeleton } from '../components/LoadingSkeleton';
import { Filter, Grid, List as ListIcon, X, SearchX, RefreshCcw, TrendingUp, Map as MapIcon, MapPin, Search } from 'lucide-react';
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
    isLoading: loading,
    isError,
  } = useInfiniteQuery({
    queryKey: ['properties', filters],
    queryFn: ({ pageParam = 1 }) => {
      const qs = buildQueryString(filters);
      return getJson(`/properties?${qs}&page=${pageParam}&limit=20`);
    },
    getNextPageParam: (lastPage, allPages) => {
      return lastPage?.length === 20 ? allPages.length + 1 : undefined;
    },
    initialPageParam: 1,
    retry: false,
    staleTime: 1000 * 30,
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
      type: '',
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

  // Fallback data when backend is unavailable
  const fallbackProperties = [
    { id: 'fb-1', title: 'Brand New 5 Marla House in DHA Phase 6', price: 28000000, location: 'DHA Phase 6', city: 'Lahore', beds: 4, baths: 5, size: '5 Marla', type: 'sale', category: 'House', image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80' },
    { id: 'fb-2', title: '3-Bed Apartment with City View in Bahria Town', price: 15000000, location: 'Bahria Town Sector C', city: 'Islamabad', beds: 3, baths: 3, size: '1,800 sq ft', type: 'sale', category: 'Flat', image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80' },
    { id: 'fb-3', title: '10 Marla Corner Plot in Gulberg III', price: 7500000, location: 'Gulberg III', city: 'Lahore', beds: 0, baths: 0, size: '10 Marla', type: 'sale', category: 'Plot', image: 'https://images.unsplash.com/photo-1582407947304-fd86f028f716?auto=format&fit=crop&w=800&q=80' },
    { id: 'fb-4', title: '2 Kanal Farmhouse with Swimming Pool', price: 120000000, location: 'Raiwind Road', city: 'Lahore', beds: 6, baths: 7, size: '2 Kanal', type: 'sale', category: 'House', image: 'https://images.unsplash.com/photo-1613977257365-aaae5a9817ff?auto=format&fit=crop&w=800&q=80' },
    { id: 'fb-5', title: 'Commercial Shop in Saddar Bazaar', price: 4500000, location: 'Saddar Bazaar', city: 'Rawalpindi', beds: 0, baths: 1, size: '250 sq ft', type: 'sale', category: 'Commercial', image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80' },
    { id: 'fb-6', title: 'Furnished Studio Apartment in Clifton', price: 35000, location: 'Clifton Block 5', city: 'Karachi', beds: 1, baths: 1, size: '600 sq ft', type: 'rent', category: 'Flat', image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80' },
    { id: 'fb-7', title: '5 Marla House in Model Town Extension', price: 18000000, location: 'Model Town Extension', city: 'Lahore', beds: 3, baths: 4, size: '5 Marla', type: 'sale', category: 'House', image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80' },
    { id: 'fb-8', title: 'Residential Plot in DHA Phase 8', price: 22000000, location: 'DHA Phase 8', city: 'Lahore', beds: 0, baths: 0, size: '1 Kanal', type: 'sale', category: 'Plot', image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80' },
    { id: 'fb-9', title: '1 Kanal House in F-10/3 Islamabad', price: 85000000, location: 'F-10/3', city: 'Islamabad', beds: 5, baths: 6, size: '1 Kanal', type: 'sale', category: 'House', image: 'https://images.unsplash.com/photo-1600573472550-8090b5e0745e?auto=format&fit=crop&w=800&q=80' },
    { id: 'fb-10', title: '3 Marla House in Gulshan-e-Maymar', price: 8500000, location: 'Gulshan-e-Maymar', city: 'Karachi', beds: 2, baths: 3, size: '3 Marla', type: 'sale', category: 'House', image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80' },
  ];

  // Filter fallback locally
  const filteredFallback = useMemo(() => {
    return fallbackProperties.filter(p => {
      if (filters.city !== 'All Cities' && p.city !== filters.city) return false;
      if (filters.category !== 'All Categories' && p.category !== filters.category) return false;
      if (filters.type && p.type !== filters.type) return false;
      if (filters.beds !== 'Any') {
        const minBeds = parseInt(filters.beds);
        if (!isNaN(minBeds) && p.beds < minBeds) return false;
      }
      if (filters.minPrice && p.price < parseInt(filters.minPrice)) return false;
      if (filters.maxPrice && filters.maxPrice < 500000000 && p.price > filters.maxPrice) return false;
      if (filters.q && !p.title.toLowerCase().includes(filters.q.toLowerCase()) && !p.location.toLowerCase().includes(filters.q.toLowerCase())) return false;
      if (filters.location && !p.location.toLowerCase().includes(filters.location.toLowerCase())) return false;
      return true;
    });
  }, [filters]);

  const displayProperties = (!isError && properties.length > 0) ? properties : filteredFallback;

  // Client-side sorting only (filtering is server-side)
  const sortedProperties = useMemo(() => {
    let result = [...displayProperties];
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
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      
      <main className="pt-28 pb-20 max-w-7xl mx-auto px-4 md:px-6 lg:px-8 relative z-10">
        {/* Mobile Filter Trigger */}
        <button 
          onClick={() => setIsFilterOpen(true)}
          className="lg:hidden fixed bottom-6 right-6 z-50 bg-accent-teal text-primary-500 p-4 rounded-full shadow-lg flex items-center gap-2 font-bold hover:shadow-xl active:scale-95 transition-all"
        >
          <Filter size={20} />
          Filters
        </button>

        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Filters Sidebar — desktop only */}
          <aside className="hidden lg:block lg:w-80 shrink-0">
            <div className="sticky top-28">
              <SearchFilters filters={filters} onChange={handleFilterChange} />
            </div>
          </aside>

          {/* Mobile filter overlay */}
          <AnimatePresence>
            {isFilterOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 lg:hidden"
              >
                <div className="absolute inset-0 bg-black/60" onClick={() => setIsFilterOpen(false)} />
                <motion.div
                  initial={{ x: '-100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '-100%' }}
                  transition={{ type: 'spring', damping: 25, stiffness: 250 }}
                  className="absolute inset-y-0 left-0 w-full max-w-sm bg-white shadow-2xl overflow-y-auto"
                >
                  <div className="p-5">
                    <div className="flex items-center justify-end mb-4">
                      <button onClick={() => setIsFilterOpen(false)} className="text-slate-400 hover:text-slate-700"><X size={22} /></button>
                    </div>
                    <SearchFilters filters={filters} onChange={handleFilterChange} />
                    <button onClick={() => setIsFilterOpen(false)} className="btn-primary w-full mt-4 py-3">
                      Show Results
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Results Area */}
          <div className="flex-1 min-w-0">
            {/* Sticky Top Search Bar */}
            <div className="sticky top-28 z-40 mb-6">
              <div className="bg-white border border-slate-200 shadow-sm p-3 rounded-xl flex items-center gap-3">
                <Search className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Search properties by location, city, or type..."
                  className="flex-1 text-sm text-slate-800 placeholder-slate-400 bg-transparent border-0 outline-none"
                  value={filters.q}
                  onChange={(e) => handleFilterChange('q', e.target.value)}
                />
                {filters.q && (
                  <button onClick={() => handleFilterChange('q', '')} className="text-slate-400 hover:text-slate-600">
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-3">
              <h1 className="text-lg sm:text-xl font-bold text-slate-800 whitespace-nowrap">
                {loading ? (
                  <span className="text-primary-600">Loading...</span>
                ) : (
                  <>
                    <span className="text-primary-600">{sortedProperties.length}</span> Properties found
                  </>
                )}
              </h1>
              
              <div className="flex items-center gap-2 sm:gap-3 shrink-0">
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
                  <button onClick={() => handleFilterChange('type', '')}><X size={12} /></button>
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
      </main>

      <Footer />
    </div>
  );
};

export default SearchPage;
