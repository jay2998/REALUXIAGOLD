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
    { id: 'fallback-1', title: 'Brand New 5 Marla House in DHA Phase 6', price: '2.8 Crore', location: 'DHA Phase 6', city: 'Lahore', beds: 4, baths: 5, size: '5 Marla', type: 'sale', category: 'House', image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80' },
    { id: 'fallback-2', title: '3-Bed Apartment with City View in Bahria Town', price: '1.5 Crore', location: 'Bahria Town Sector C', city: 'Islamabad', beds: 3, baths: 3, size: '1,800 sq ft', type: 'sale', category: 'Flat', image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80' },
    { id: 'fallback-3', title: '10 Marla Corner Plot in Gulberg III', price: '75 Lakh', location: 'Gulberg III', city: 'Lahore', beds: 0, baths: 0, size: '10 Marla', type: 'sale', category: 'Plot', image: 'https://images.unsplash.com/photo-1582407947304-fd86f028f716?auto=format&fit=crop&w=800&q=80' },
    { id: 'fallback-4', title: '2 Kanal Farmhouse with Swimming Pool', price: '12 Crore', location: 'Raiwind Road', city: 'Lahore', beds: 6, baths: 7, size: '2 Kanal', type: 'sale', category: 'House', image: 'https://images.unsplash.com/photo-1613977257365-aaae5a9817ff?auto=format&fit=crop&w=800&q=80' },
    { id: 'fallback-5', title: 'Commercial Shop in Saddar Bazaar', price: '45 Lakh', location: 'Saddar Bazaar', city: 'Rawalpindi', beds: 0, baths: 1, size: '250 sq ft', type: 'sale', category: 'Commercial', image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80' },
    { id: 'fallback-6', title: 'Furnished Studio Apartment in Clifton', price: '35,000/month', location: 'Clifton Block 5', city: 'Karachi', beds: 1, baths: 1, size: '600 sq ft', type: 'rent', category: 'Flat', image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80' },
    { id: 'fallback-7', title: '5 Marla House in Model Town Extension', price: '1.8 Crore', location: 'Model Town Extension', city: 'Lahore', beds: 3, baths: 4, size: '5 Marla', type: 'sale', category: 'House', image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80' },
    { id: 'fallback-8', title: 'Residential Plot in DHA Phase 8', price: '2.2 Crore', location: 'DHA Phase 8', city: 'Lahore', beds: 0, baths: 0, size: '1 Kanal', type: 'sale', category: 'Plot', image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80' },
    { id: 'fallback-9', title: '1 Kanal House in F-10/3 Islamabad', price: '8.5 Crore', location: 'F-10/3', city: 'Islamabad', beds: 5, baths: 6, size: '1 Kanal', type: 'sale', category: 'House', image: 'https://images.unsplash.com/photo-1600573472550-8090b5e0745e?auto=format&fit=crop&w=800&q=80' },
    { id: 'fallback-10', title: '3 Marla House in Gulshan-e-Maymar', price: '85 Lakh', location: 'Gulshan-e-Maymar', city: 'Karachi', beds: 2, baths: 3, size: '3 Marla', type: 'sale', category: 'House', image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80' },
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
    { name: 'Lahore', count: '1,200+', image: 'https://unsplash.com/photos/tI7tQHxxedY/download?force=true&w=400' },
    { name: 'Islamabad', count: '850+', image: 'https://unsplash.com/photos/8J8TnrHMC4c/download?force=true&w=400' },
    { name: 'Karachi', count: '2,100+', image: 'https://unsplash.com/photos/e94PdLIwSJc/download?force=true&w=400' },
    { name: 'Rawalpindi', count: '600+', image: 'https://unsplash.com/photos/BojQMY8syfI/download?force=true&w=400' },
    { name: 'Gujranwala', count: '300+', image: 'https://unsplash.com/photos/NgzdlZSmsTg/download?force=true&w=400' },
    { name: 'Multan', count: '250+', image: 'https://unsplash.com/photos/AWTJMjFjSok/download?force=true&w=400' },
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
      <section className="relative pt-24 pb-12 md:pb-16 overflow-hidden">
        <div className="absolute inset-0">
          <video autoPlay muted loop playsInline poster="https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1920&q=80" className="w-full h-full object-cover">
            <source src="https://videos.pexels.com/video-files/17224631/17224631-hd_1920_1080_30fps.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 md:px-6">
          <div className="text-center max-w-3xl mx-auto mb-8 md:mb-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-gold/20 border border-accent-gold/30 text-accent-gold text-xs font-bold uppercase tracking-wider mb-4 backdrop-blur-sm">
              <TrendingUp className="w-3.5 h-3.5" /> Pakistan's #1 Real Estate Platform
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold text-white leading-tight mb-4 drop-shadow-lg">
              Find Your Perfect Property in Pakistan
            </h1>
            <p className="text-gray-200 text-base md:text-lg leading-relaxed max-w-2xl mx-auto drop-shadow">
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
      <section className="relative py-10 md:py-12 overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1920&q=80" alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-slate-50/95" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 md:px-6">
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
      <section className="relative py-14 md:py-18 overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1560520653-9e0e4c89eb11?auto=format&fit=crop&w=1920&q=80" alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-white/92" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 md:px-6">
          <div className="text-center mb-8">
            <h2 className="text-lg font-bold text-primary-500">Why Choose <span className="text-accent-gold">REALUXIA</span></h2>
            <p className="text-sm text-slate-600 mt-1">We make property transactions simple, transparent, and secure.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {features.map((item, i) => (
              <div key={i} className="bg-white/95 backdrop-blur-sm rounded-xl border border-slate-200 p-6 hover:shadow-md transition-shadow">
                <div className="w-11 h-11 rounded-xl bg-accent-gold/10 flex items-center justify-center mb-4">
                  <item.icon className="w-5 h-5 text-accent-gold" />
                </div>
                <h3 className="font-bold text-primary-500 mb-1.5">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Cities */}
      <section className="py-10 md:py-12 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="text-center mb-6">
            <h2 className="text-lg font-bold text-slate-800">Popular Cities</h2>
            <p className="text-sm text-slate-500 mt-1">Find properties in major cities across Pakistan</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {cities.map((city) => (
              <button key={city.name} onClick={() => navigate(`/search?city=${city.name}`)}
                className="relative p-4 md:p-5 rounded-xl text-center overflow-hidden group border border-slate-200 hover:border-accent-teal hover:shadow-md transition-all h-36"
              >
                <img src={city.image} alt={city.name} className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/20" />
                <div className="absolute inset-0 bg-primary-500/40 group-hover:bg-primary-500/20 transition-colors" />
                <div className="relative flex flex-col items-center justify-end h-full">
                  <MapPin className="w-5 h-5 text-white/80 mb-1" />
                  <div className="text-sm font-bold text-white drop-shadow-sm">{city.name}</div>
                  <div className="text-xs text-white/70 drop-shadow-sm">{city.count} listings</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-16 md:py-20 overflow-hidden">
        <div className="absolute inset-0">
          <video autoPlay muted loop playsInline poster="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1920&q=80" className="w-full h-full object-cover">
            <source src="https://videos.pexels.com/video-files/8334350/8334350-hd_1920_1080_30fps.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-r from-primary-500/95 to-primary-500/80" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 md:px-6 text-center">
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
