import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import PropertyCard from '../components/PropertyCard';
import SearchFilters from '../components/SearchFilters';
import { Filter, SlidersHorizontal, Grid, List as ListIcon } from 'lucide-react';
import { motion } from 'framer-motion';

const Search = () => {
  const [viewMode, setViewMode] = useState('grid');
  
  // Mock data for search results
  const properties = [
    {
      id: 1,
      title: 'Modern Villa in DHA Phase 6',
      price: '8.5 Crore',
      location: 'DHA Phase 6',
      city: 'Lahore',
      beds: 5,
      baths: 6,
      size: '1 Kanal',
      type: 'sale',
      image: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&q=80'
    },
    {
      id: 2,
      title: 'Luxury Apartment with View',
      price: '2.4 Crore',
      location: 'E-11',
      city: 'Islamabad',
      beds: 3,
      baths: 3,
      size: '1800 Sq.Ft',
      type: 'sale',
      image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80'
    },
    {
      id: 3,
      title: 'Elegant House for Rent',
      price: '1.5 Lakh / mo',
      location: 'Bahria Town',
      city: 'Karachi',
      beds: 4,
      baths: 4,
      size: '500 Sq.Yd',
      type: 'rent',
      image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80'
    },
    {
      id: 4,
      title: 'Commercial Plaza unit',
      price: '12 Crore',
      location: 'Gulberg 3',
      city: 'Lahore',
      beds: 0,
      baths: 2,
      size: '10 Marla',
      type: 'sale',
      image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80'
    },
    {
      id: 5,
      title: 'Studio Apartment',
      price: '85 Lakh',
      location: 'DHA Phase 8',
      city: 'Karachi',
      beds: 1,
      baths: 1,
      size: '600 Sq.Ft',
      type: 'sale',
      image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80'
    },
    {
      id: 6,
      title: 'Brand New 5 Marla House',
      price: '1.8 Crore',
      location: 'Johar Town',
      city: 'Lahore',
      beds: 3,
      baths: 4,
      size: '5 Marla',
      type: 'sale',
      image: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&q=80'
    }
  ];

  return (
    <div className="min-h-screen bg-[#030712]">
      <Navbar />
      
      <main className="pt-28 pb-20 max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Filters Sidebar */}
          <aside className="lg:w-80 shrink-0">
            <div className="sticky top-28 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Filter className="w-5 h-5 text-primary-500" />
                  Filters
                </h2>
                <button className="text-sm text-primary-400 hover:text-primary-300 font-medium">Reset All</button>
              </div>
              <SearchFilters />
              
              <div className="glass-card p-6 rounded-2xl">
                <h3 className="text-white font-bold mb-4">Price Range</h3>
                <div className="space-y-4">
                  <input type="range" className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-primary-600" />
                  <div className="flex justify-between text-sm text-slate-400">
                    <span>Rs. 0</span>
                    <span>Rs. 50Cr+</span>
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
                      <input type="checkbox" className="hidden" />
                      <span className="text-slate-400 group-hover:text-slate-200 transition-colors text-sm">{item}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Results Area */}
          <div className="flex-1">
            <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
              <h1 className="text-2xl font-bold text-white">
                <span className="text-primary-500">{properties.length}</span> Properties found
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
                
                <select className="bg-slate-900 border border-slate-800 text-slate-300 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary-500">
                  <option>Sort by: Newest</option>
                  <option>Price: Low to High</option>
                  <option>Price: High to Low</option>
                </select>
              </div>
            </div>

            <div className={`grid gap-8 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}>
              <AnimatePresence>
                {properties.map((property, idx) => (
                  <motion.div
                    key={property.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                  >
                    <PropertyCard property={property} horizontal={viewMode === 'list'} />
                  </motion.div>
                ))}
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
