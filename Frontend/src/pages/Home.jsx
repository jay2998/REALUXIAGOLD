import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import PropertyCard from '../components/PropertyCard';
import SearchFilters from '../components/SearchFilters';
import { PropertyCardSkeleton } from '../components/LoadingSkeleton';
import {
  ArrowRight, Search, Building2, Home as HomeIcon, Square,
  Store, DoorOpen, MapPin, Shield, Award, Users, TrendingUp,
} from 'lucide-react';
import { getJson } from '../lib/api';

const Home = () => {
  const navigate = useNavigate();

  const fallbackProperties = [
    { id: 'fallback-1', title: 'Luxury 5 Marla House in DHA Phase 6', price: '2.8 Crore', location: 'DHA Phase 6', city: 'Lahore', beds: 4, baths: 5, size: '5 Marla', type: 'sale', category: 'House', image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80' },
    { id: 'fallback-2', title: 'Modern Apartment in Bahria Town', price: '1.5 Crore', location: 'Bahria Town Sector C', city: 'Islamabad', beds: 3, baths: 3, size: '1,800 sq ft', type: 'sale', category: 'Flat', image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80' },
    { id: 'fallback-3', title: '10 Marla Corner Plot for Sale', price: '75 Lakh', location: 'Gulberg III', city: 'Lahore', beds: 0, baths: 0, size: '10 Marla', type: 'sale', category: 'Plot', image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80' },
    { id: 'fallback-4', title: '2 Kanal Farmhouse with Pool', price: '12 Crore', location: 'Raiwind Road', city: 'Lahore', beds: 6, baths: 7, size: '2 Kanal', type: 'sale', category: 'House', image: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&q=80' },
    { id: 'fallback-5', title: 'Commercial Shop in Saddar', price: '45 Lakh', location: 'Saddar Bazaar', city: 'Rawalpindi', beds: 0, baths: 1, size: '250 sq ft', type: 'sale', category: 'Commercial', image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80' },
    { id: 'fallback-6', title: 'Furnished Studio for Rent', price: '35,000/month', location: 'Clifton Block 5', city: 'Karachi', beds: 1, baths: 1, size: '600 sq ft', type: 'rent', category: 'Flat', image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&q=80' },
  ];

  const [featuredProperties, setFeaturedProperties] = useState(fallbackProperties);
  const [loading, setLoading] = useState(true);

  const categories = [
    { icon: HomeIcon, label: 'Houses', count: '200+' },
    { icon: Building2, label: 'Flats', count: '180+' },
    { icon: Square, label: 'Plots', count: '150+' },
    { icon: Store, label: 'Commercial', count: '90+' },
    { icon: DoorOpen, label: 'Rooms', count: '60+' },
  ];

  const cities = [
    { name: 'Lahore', count: '1,200+' },
    { name: 'Islamabad', count: '850+' },
    { name: 'Karachi', count: '2,100+' },
    { name: 'Rawalpindi', count: '600+' },
    { name: 'Gujranwala', count: '300+' },
    { name: 'Multan', count: '250+' },
  ];

  const features = [
    { icon: Shield, title: 'Verified Listings', desc: 'Every property is manually verified to ensure authentic details and real photos.' },
    { icon: Award, title: 'Prime Locations', desc: 'Access to properties in Pakistan\'s most sought-after housing societies and commercial areas.' },
    { icon: Users, title: 'Direct Agent Contact', desc: 'Connect with verified agents directly via chat or WhatsApp. No middlemen, no fees.' },
  ];

  useEffect(() => {
    document.title = 'REALUXIA - Pakistan\'s #1 Real Estate Platform';
    let ignore = false;
    const load = async () => {
      try {
        const response = await getJson('/properties');
        if (!ignore && Array.isArray(response)) {
          setFeaturedProperties(response.slice(0, 6));
        }
      } catch { /* keep fallback */ } finally {
        if (!ignore) setLoading(false);
      }
    };
    load();
    return () => { ignore = true; };
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      {/* Hero */}
      <section className="bg-gradient-to-b from-white to-slate-50 pt-24 pb-12 md:pb-16">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="text-center max-w-3xl mx-auto mb-8 md:mb-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-teal/10 border border-accent-teal/20 text-accent-teal text-xs font-bold uppercase tracking-wider mb-4">
              <TrendingUp className="w-3.5 h-3.5" /> Pakistan's #1 Real Estate Platform
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold text-primary-500 leading-tight mb-4">
              Find Your Perfect Property in Pakistan
            </h1>
            <p className="text-slate-500 text-base md:text-lg leading-relaxed max-w-2xl mx-auto">
              Browse thousands of verified listings across all major cities. Buy, sell, or rent with confidence.
            </p>
          </div>
          <div className="max-w-4xl mx-auto">
            <SearchFilters horizontal={true} />
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-8 md:py-10">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-slate-800">Browse by Category</h2>
            <Link to="/search" className="text-sm font-medium text-accent-teal hover:underline">View All</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {categories.map((cat) => (
              <button key={cat.label} onClick={() => navigate(`/search?category=${cat.label}&type=sale`)}
                className="flex flex-col items-center gap-2 p-4 md:p-5 rounded-xl bg-white border border-slate-200 hover:border-accent-teal hover:shadow-md transition-all"
              >
                <div className="w-10 h-10 rounded-lg bg-slate-50 flex items-center justify-center">
                  <cat.icon className="w-5 h-5 text-slate-600" />
                </div>
                <div className="text-center">
                  <div className="text-sm font-bold text-slate-800">{cat.label}</div>
                  <div className="text-[11px] text-slate-400">{cat.count} listings</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-8 md:py-10 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Featured Properties</h2>
              <p className="text-sm text-slate-500 mt-0.5">Latest listings from trusted agents across Pakistan</p>
            </div>
            <button onClick={() => navigate('/search')} className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-bold text-accent-teal border border-accent-teal/30 hover:bg-accent-teal/5 transition-colors">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[...Array(6)].map((_, i) => (<PropertyCardSkeleton key={i} />))}
            </div>
          ) : featuredProperties.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {featuredProperties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-slate-50 rounded-xl border border-slate-200">
              <Search className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-slate-700">No properties yet</h3>
              <p className="text-sm text-slate-500 mt-1 mb-4">Be the first to list your property.</p>
              <Link to="/post-property" className="btn-primary">List Your Property</Link>
            </div>
          )}
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-10 md:py-14">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="text-center mb-8">
            <h2 className="text-lg font-bold text-slate-800">Why Choose REALUXIA</h2>
            <p className="text-sm text-slate-500 mt-1">We make property transactions simple, transparent, and secure.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {features.map((item, i) => (
              <div key={i} className="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-md transition-shadow">
                <div className="w-11 h-11 rounded-xl bg-accent-teal/10 flex items-center justify-center mb-4">
                  <item.icon className="w-5 h-5 text-accent-teal" />
                </div>
                <h3 className="font-bold text-slate-800 mb-1.5">{item.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Cities */}
      <section className="py-8 md:py-10 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="text-center mb-6">
            <h2 className="text-lg font-bold text-slate-800">Popular Cities</h2>
            <p className="text-sm text-slate-500 mt-1">Find properties in major cities across Pakistan</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {cities.map((city) => (
              <button key={city.name} onClick={() => navigate(`/search?city=${city.name}`)}
                className="p-4 md:p-5 rounded-xl text-center bg-white border border-slate-200 hover:border-accent-teal hover:shadow-md transition-all"
              >
                <MapPin className="w-5 h-5 text-slate-400 mx-auto mb-1.5" />
                <div className="text-sm font-bold text-slate-800">{city.name}</div>
                <div className="text-xs text-slate-400">{city.count} listings</div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-12 md:py-16 bg-primary-500">
        <div className="max-w-7xl mx-auto px-4 md:px-6 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">Are you a real estate agent?</h2>
          <p className="text-teal-200 text-sm md:text-base mb-6 max-w-lg mx-auto">Join Pakistan's fastest growing property network. Showcase your listings to thousands of serious buyers.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/auth" className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-bold text-primary-500 bg-accent-teal hover:shadow-lg transition-all">
              Become an Agent
            </Link>
            <button onClick={() => navigate('/search')} className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-bold text-white border-2 border-white/30 hover:bg-white/10 transition-all">
              Browse Properties
            </button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;
