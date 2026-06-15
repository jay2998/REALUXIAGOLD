import React, { useState, useEffect, useMemo } from 'react';
import { Search, MapPin, Home, Bed, Bath, Layout, X, Filter, Ruler } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CITY_SOCIETIES, AREA_UNITS, getStoredAreaUnit, setStoredAreaUnit } from '../lib/area';

const SearchFilters = ({ horizontal = false, filters: externalFilters, onChange: externalOnChange }) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isControlled = externalFilters && externalOnChange;

  const [areaUnit, setAreaUnit] = useState(getStoredAreaUnit);

  const [localFilters, setLocalFilters] = useState({
    city: 'All Cities',
    type: 'sale',
    category: 'All Categories',
    beds: 'Any',
    baths: 'Any',
    minPrice: '',
    maxPrice: '',
    location: '',
    q: '',
    amenities: [],
  });

  const [searchTerm, setSearchTerm] = useState(localFilters.q);

  useEffect(() => {
    if (isControlled) {
      setLocalFilters(prev => ({ ...prev, ...externalFilters }));
    } else {
      const fromUrl = {
        city: searchParams.get('city') || 'All Cities',
        type: searchParams.get('type') || 'sale',
        category: searchParams.get('category') || 'All Categories',
        beds: searchParams.get('beds') || 'Any',
        baths: searchParams.get('baths') || 'Any',
        minPrice: searchParams.get('minPrice') || '',
        maxPrice: searchParams.get('maxPrice') || '',
        location: searchParams.get('location') || '',
        q: searchParams.get('q') || '',
        amenities: searchParams.get('amenities') ? searchParams.get('amenities').split(',') : [],
      };
      setLocalFilters(fromUrl);
      setSearchTerm(fromUrl.q);
    }
  }, [isControlled, JSON.stringify(externalFilters), searchParams]);

  const cities = ['All Cities', ...Object.keys(CITY_SOCIETIES).filter(c => c !== 'All Cities')];

  const societies = useMemo(() => {
    const list = CITY_SOCIETIES[localFilters.city] || [];
    return list;
  }, [localFilters.city]);

  const categories = ['All Categories', 'House', 'Flat', 'Plot', 'Commercial', 'Room'];
  const amenityOptions = ['Security', 'Pool', 'Gym', 'Parking', 'Gas', 'Electricity', 'Water', 'Garden'];

  const handleChange = (field, value) => {
    const next = { ...localFilters, [field]: value };
    if (field === 'city') {
      next.location = '';
    }
    setLocalFilters(next);
    if (isControlled) {
      externalOnChange(field, value);
    }
  };

  const handleAreaUnitToggle = () => {
    const units = [AREA_UNITS.MARLA, AREA_UNITS.KANAL, AREA_UNITS.SQ_FT, AREA_UNITS.SQ_YD];
    const idx = units.indexOf(areaUnit);
    const next = units[(idx + 1) % units.length];
    setAreaUnit(next);
    setStoredAreaUnit(next);
  };

  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchTerm !== localFilters.q) {
        handleChange('q', searchTerm);
      }
    }, 500);
    return () => clearTimeout(handler);
  }, [searchTerm, localFilters.q]);

  const activeFilterCount = useMemo(() => {
    const defaults = {
      city: 'All Cities',
      type: 'sale',
      category: 'All Categories',
      beds: 'Any',
      baths: 'Any',
      minPrice: '',
      maxPrice: '',
      location: '',
      q: '',
    };
    return Object.keys(localFilters).reduce((acc, key) => {
      if (key === 'amenities') return acc + (localFilters[key]?.length || 0);
      return localFilters[key] !== defaults[key] ? acc + 1 : acc;
    }, 0);
  }, [localFilters]);

  const handleClear = () => {
    const cleared = {
      city: 'All Cities',
      type: '',
      category: 'All Categories',
      beds: 'Any',
      baths: 'Any',
      minPrice: '',
      maxPrice: '',
      location: '',
      q: '',
      amenities: [],
    };
    setLocalFilters(cleared);
    setSearchTerm('');
    if (isControlled) {
      Object.entries(cleared).forEach(([key, val]) => externalOnChange(key, val));
    }
  };

  const handleSearch = () => {
    if (isControlled) return;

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
    <div className={`bg-white border border-slate-200 shadow-sm p-5 rounded-2xl ${horizontal ? 'flex flex-wrap items-end gap-4' : 'flex flex-col gap-4'}`}>
      {/* Header with Badge & Clear Button (hidden in horizontal mode) */}
      {!horizontal && (
        <div className="flex items-center justify-between w-full mb-1">
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-accent-gold" />
            <span className="text-sm font-bold text-slate-800">Filters</span>
            {activeFilterCount > 0 && (
              <span className="bg-accent-gold text-primary-500 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                {activeFilterCount}
              </span>
            )}
          </div>
          <button onClick={handleClear} className="text-xs text-slate-500 hover:text-accent-gold transition-colors flex items-center gap-1 font-medium">
            <X size={12} />
            Clear
          </button>
        </div>
      )}

      {/* Keyword Search */}
      <div className={`${horizontal ? 'flex-1 min-w-[200px]' : ''}`}>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Keyword</label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-accent-gold" />
          <input
            type="text"
            placeholder="e.g. DHA Phase 6"
            className="input-field pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
      </div>

      {/* Purpose Toggle */}
      <div className={`${horizontal ? 'flex-1 min-w-[160px]' : ''}`}>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Purpose</label>
        <div className="flex p-0.5 bg-slate-100 rounded-xl border border-slate-200">
          <button
            type="button"
            onClick={() => handleChange('type', 'sale')}
            className={`flex-1 py-2 rounded-lg font-bold text-xs transition-all ${localFilters.type === 'sale' ? 'bg-accent-gold text-primary-500 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
          >
            Buy
          </button>
          <button
            type="button"
            onClick={() => handleChange('type', 'rent')}
            className={`flex-1 py-2 rounded-lg font-bold text-xs transition-all ${localFilters.type === 'rent' ? 'bg-accent-gold text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
          >
            Rent
          </button>
        </div>
      </div>

      {/* City */}
      <div className={`${horizontal ? 'flex-1 min-w-[150px]' : ''}`}>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">City</label>
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-accent-teal" />
          <select
            value={localFilters.city}
            onChange={(e) => handleChange('city', e.target.value)}
            className="input-field pl-10 appearance-none"
          >
            {cities.map(city => <option key={city}>{city}</option>)}
          </select>
        </div>
      </div>

      {/* Location / Society — dynamic based on city */}
      <div className={`${horizontal ? 'flex-1 min-w-[160px]' : ''}`}>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Society / Area</label>
        <div className="relative">
          <Layout className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-accent-teal" />
          {societies.length > 0 ? (
            <select
              value={localFilters.location}
              onChange={(e) => handleChange('location', e.target.value)}
              className="input-field pl-10 appearance-none"
            >
              <option value="">All {localFilters.city} societies</option>
              {societies.map(s => <option key={s}>{s}</option>)}
            </select>
          ) : (
            <input
              type="text"
              placeholder="e.g. DHA, Bahria"
              className="input-field pl-10"
              value={localFilters.location}
              onChange={(e) => handleChange('location', e.target.value)}
              onKeyDown={handleKeyDown}
            />
          )}
        </div>
      </div>

      {/* Property Type */}
      <div className={`${horizontal ? 'flex-1 min-w-[150px]' : ''}`}>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Property Type</label>
        <div className="relative">
          <Home className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-accent-gold" />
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
      <div className={`${horizontal ? 'flex-1 min-w-[110px]' : ''}`}>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Bedrooms</label>
        <div className="relative">
          <Bed className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-accent-gold" />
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
      <div className={`${horizontal ? 'flex-1 min-w-[110px]' : ''}`}>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Bathrooms</label>
        <div className="relative">
          <Bath className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-accent-gold" />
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
      <div className={`${horizontal ? 'flex-1 min-w-[180px]' : ''}`}>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Price Range (PKR)</label>
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Min"
            className="input-field flex-1 text-sm"
            value={localFilters.minPrice}
            onChange={(e) => handleChange('minPrice', e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <input
            type="number"
            placeholder="Max"
            className="input-field flex-1 text-sm"
            value={localFilters.maxPrice}
            onChange={(e) => handleChange('maxPrice', e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
      </div>

      {/* Area Unit Toggle */}
      <div className={`${horizontal ? 'flex-1 min-w-[140px]' : ''}`}>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Area Unit</label>
        <button
          type="button"
          onClick={handleAreaUnitToggle}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 text-sm font-bold hover:bg-slate-200 active:scale-[0.97] transition-all duration-200"
        >
          <Ruler className="w-4 h-4 text-accent-gold" />
          {areaUnit}
        </button>
      </div>

      {/* Amenities Multi-select (desktop only) */}
      {!horizontal && (
        <div className="space-y-3">
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Amenities</label>
          <div className="grid grid-cols-2 gap-2">
            {amenityOptions.map(option => (
              <button
                key={option}
                type="button"
                onClick={() => {
                  const current = localFilters.amenities || [];
                  const updated = current.includes(option)
                    ? current.filter(a => a !== option)
                    : [...current, option];
                  handleChange('amenities', updated);
                }}
                className={`px-3 py-2 rounded-xl text-xs font-medium border transition-all text-left truncate ${localFilters.amenities?.includes(option) ? 'bg-accent-gold/10 border-accent-gold/50 text-accent-gold-dark font-semibold' : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'}`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Search Button (only when not controlled) */}
      {!isControlled && (
        <button onClick={handleSearch} className="btn-primary h-[48px] px-8 shadow-md">
          <Search className="w-5 h-5" />
          Search
        </button>
      )}
    </div>
  );
};

export default SearchFilters;
