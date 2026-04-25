import React, { useState, useEffect } from 'react';
import { Search, MapPin, Home, Bed, Bath, Layout, Tag } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';

const SearchFilters = ({ horizontal = false, filters: externalFilters, onChange: externalOnChange }) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isControlled = externalFilters && externalOnChange;

  const [localFilters, setLocalFilters] = useState({
    city: 'Lahore',
    type: 'sale',
    category: 'House',
    beds: 'Any',
    baths: 'Any',
    minPrice: '',
    maxPrice: '',
    location: '',
    q: '',
  });

  // Sync with external filters or URL params on mount
  useEffect(() => {
    if (isControlled) {
      setLocalFilters(prev => ({ ...prev, ...externalFilters }));
    } else {
      const fromUrl = {
        city: searchParams.get('city') || 'Lahore',
        type: searchParams.get('type') || 'sale',
        category: searchParams.get('category') || 'House',
        beds: searchParams.get('beds') || 'Any',
        baths: searchParams.get('baths') || 'Any',
        minPrice: searchParams.get('minPrice') || '',
        maxPrice: searchParams.get('maxPrice') || '',
        location: searchParams.get('location') || '',
        q: searchParams.get('q') || '',
      };
      setLocalFilters(fromUrl);
    }
  }, [isControlled, JSON.stringify(externalFilters)]);

  const cities = ['Lahore', 'Islamabad', 'Karachi', 'Rawalpindi', 'Gujranwala', 'Faisalabad', 'Multan'];
  const categories = ['House', 'Flat', 'Plot', 'Commercial', 'Room'];

  const handleChange = (field, value) => {
    const next = { ...localFilters, [field]: value };
    setLocalFilters(next);
    if (isControlled) {
      externalOnChange(field, value);
    }
  };

  const handleSearch = () => {
    if (isControlled) return; // Controlled mode lets parent handle search

    const params = new URLSearchParams();
    Object.entries(localFilters).forEach(([key, value]) => {
      if (value && value !== 'Any' && value !== 'All Cities' && value !== 'All Categories') {
        params.set(key, String(value));
      }
    });
    navigate(`/search?${params.toString()}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSearch();
  };

  return (
    <div className={`glass-card p-4 rounded-2xl ${horizontal ? 'flex flex-wrap items-end gap-4' : 'flex flex-col gap-4'}`}>
      {/* Keyword Search */}
      <div className={`${horizontal ? 'flex-1 min-w-[220px]' : ''}`}>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Keyword</label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-500" />
          <input
            type="text"
            placeholder="e.g. DHA Phase 6"
            className="input-field pl-10"
            value={localFilters.q}
            onChange={(e) => handleChange('q', e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
      </div>

      {/* Purpose Toggle */}
      <div className={`${horizontal ? 'flex-1 min-w-[180px]' : ''}`}>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Purpose</label>
        <div className="flex p-1 bg-slate-900 rounded-xl border border-slate-800">
          <button
            type="button"
            onClick={() => handleChange('type', 'sale')}
            className={`flex-1 py-2 rounded-lg font-bold text-xs transition-all ${localFilters.type === 'sale' ? 'bg-primary-600 text-white' : 'text-slate-400 hover:text-white'}`}
          >
            Buy
          </button>
          <button
            type="button"
            onClick={() => handleChange('type', 'rent')}
            className={`flex-1 py-2 rounded-lg font-bold text-xs transition-all ${localFilters.type === 'rent' ? 'bg-accent-gold text-black' : 'text-slate-400 hover:text-white'}`}
          >
            Rent
          </button>
        </div>
      </div>

      {/* City */}
      <div className={`${horizontal ? 'flex-1 min-w-[160px]' : ''}`}>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">City</label>
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-500" />
          <select
            value={localFilters.city}
            onChange={(e) => handleChange('city', e.target.value)}
            className="input-field pl-10 appearance-none"
          >
            {cities.map(city => <option key={city}>{city}</option>)}
          </select>
        </div>
      </div>

      {/* Location / Society */}
      <div className={`${horizontal ? 'flex-1 min-w-[180px]' : ''}`}>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Society / Area</label>
        <div className="relative">
          <Layout className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-500" />
          <input
            type="text"
            placeholder="e.g. DHA, Bahria"
            className="input-field pl-10"
            value={localFilters.location}
            onChange={(e) => handleChange('location', e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
      </div>

      {/* Property Type */}
      <div className={`${horizontal ? 'flex-1 min-w-[160px]' : ''}`}>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Property Type</label>
        <div className="relative">
          <Home className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-500" />
          <select
            value={localFilters.category}
            onChange={(e) => handleChange('category', e.target.value)}
            className="input-field pl-10 appearance-none"
          >
            {categories.map(cat => <option key={cat}>{cat}</option>)}
          </select>
        </div>
      </div>

      {/* Bedrooms */}
      <div className={`${horizontal ? 'flex-1 min-w-[120px]' : ''}`}>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Bedrooms</label>
        <div className="relative">
          <Bed className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-500" />
          <select
            value={localFilters.beds}
            onChange={(e) => handleChange('beds', e.target.value)}
            className="input-field pl-10 appearance-none"
          >
            {['Any', '1', '2', '3', '4', '5+'].map(num => <option key={num}>{num}</option>)}
          </select>
        </div>
      </div>

      {/* Bathrooms */}
      <div className={`${horizontal ? 'flex-1 min-w-[120px]' : ''}`}>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Bathrooms</label>
        <div className="relative">
          <Bath className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-500" />
          <select
            value={localFilters.baths}
            onChange={(e) => handleChange('baths', e.target.value)}
            className="input-field pl-10 appearance-none"
          >
            {['Any', '1', '2', '3', '4+'].map(num => <option key={num}>{num}</option>)}
          </select>
        </div>
      </div>

      {/* Price Range */}
      <div className={`${horizontal ? 'flex-1 min-w-[200px]' : ''}`}>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Price Range (PKR)</label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-500" />
            <input
              type="number"
              placeholder="Min"
              className="input-field pl-8 text-sm"
              value={localFilters.minPrice}
              onChange={(e) => handleChange('minPrice', e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>
          <div className="relative flex-1">
            <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-500" />
            <input
              type="number"
              placeholder="Max"
              className="input-field pl-8 text-sm"
              value={localFilters.maxPrice}
              onChange={(e) => handleChange('maxPrice', e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>
        </div>
      </div>

      {/* Search Button (only when not controlled) */}
      {!isControlled && (
        <button onClick={handleSearch} className="btn-primary h-[50px] px-8">
          <Search className="w-5 h-5" />
          Search
        </button>
      )}
    </div>
  );
};

export default SearchFilters;

