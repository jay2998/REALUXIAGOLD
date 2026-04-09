import React, { useState } from 'react';
import { Search, MapPin, Home, Bed, Bath, Layout } from 'lucide-react';

const SearchFilters = ({ horizontal = false }) => {
  const [filters, setFilters] = useState({
    city: 'Lahore',
    type: 'sale',
    category: 'House',
    beds: 'Any',
    baths: 'Any'
  });

  const cities = ['Lahore', 'Islamabad', 'Karachi', 'Rawalpindi', 'Gujranwala'];
  const categories = ['House', 'Flat', 'Plot', 'Commercial'];

  return (
    <div className={`glass-card p-4 rounded-2xl ${horizontal ? 'flex flex-wrap items-end gap-4' : 'flex flex-col gap-4'}`}>
      <div className="flex-1 min-w-[200px]">
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">City</label>
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-500" />
          <select 
            value={filters.city}
            onChange={(e) => setFilters({...filters, city: e.target.value})}
            className="input-field pl-10 appearance-none"
          >
            {cities.map(city => <option key={city}>{city}</option>)}
          </select>
        </div>
      </div>

      <div className="flex-1 min-w-[200px]">
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Property Type</label>
        <div className="relative">
          <Layout className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-500" />
          <select 
            value={filters.category}
            onChange={(e) => setFilters({...filters, category: e.target.value})}
            className="input-field pl-10 appearance-none"
          >
            {categories.map(cat => <option key={cat}>{cat}</option>)}
          </select>
        </div>
      </div>

      <div className="flex-1 min-w-[120px]">
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Bedrooms</label>
        <div className="relative">
          <Bed className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-500" />
          <select 
            value={filters.beds}
            onChange={(e) => setFilters({...filters, beds: e.target.value})}
            className="input-field pl-10 appearance-none"
          >
            {['Any', '1', '2', '3', '4', '5+'].map(num => <option key={num}>{num}</option>)}
          </select>
        </div>
      </div>

      <div className="flex-1 min-w-[120px]">
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Bathrooms</label>
        <div className="relative">
          <Bath className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-500" />
          <select 
            value={filters.baths}
            onChange={(e) => setFilters({...filters, baths: e.target.value})}
            className="input-field pl-10 appearance-none"
          >
            {['Any', '1', '2', '3', '4+'].map(num => <option key={num}>{num}</option>)}
          </select>
        </div>
      </div>

      <button className="btn-primary h-[50px] px-8">
        <Search className="w-5 h-5" />
        Search
      </button>
    </div>
  );
};

export default SearchFilters;
