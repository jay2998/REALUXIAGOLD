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
  Crown, ChevronRight, CheckCircle2, MessageCircle,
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
    { name: 'Lahore', count: '1,200+', image: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=400&q=80' },
    { name: 'Islamabad', count: '850+', image: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=400&q=80' },
    { name: 'Karachi', count: '2,100+', image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=80' },
    { name: 'Rawalpindi', count: '600+', image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=400&q=80' },
    { name: 'Gujranwala', count: '300+', image: 'https://images.unsplash.com/photo-1600573472550-8090b5e0745e?auto=format&fit=crop&w=400&q=80' },
    { name: 'Multan', count: '250+', image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=400&q=80' },
  ];

  const features = [
    { icon: Shield, title: 'Verified Listings', desc: 'Every property is manually verified to ensure authentic details and real photos.' },
    { icon: Award, title: 'Prime Locations', desc: 'Access to properties in Pakistan\'s most sought-after housing societies and commercial areas.' },
    { icon: Users, title: 'Direct Agent Contact', desc: 'Connect with verified agents directly via chat or WhatsApp. No middlemen, no fees.' },
  ];

  useEffect(() => {
    document.title = 'REALUXIA GOLD - Pakistan\'s #1 Real Estate Platform';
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
      <section className="relative min-h-[85vh] md:min-h-[90vh] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <video autoPlay muted loop playsInline poster="https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1920&q=80" className="w-full h-full object-cover">
            <source src="https://videos.pexels.com/video-files/17224631/17224631-hd_1920_1080_30fps.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black/90" />
          <div className="absolute inset-0 bg-gradient-to-r from-primary-500/40 via-transparent to-primary-500/40" />
        </div>
        <div className="relative w-full py-20 md:py-28">
          <div className="container-page">
            <div className="text-center max-w-4xl mx-auto mb-10 md:mb-12">
              <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-accent-gold/15 border border-accent-gold/30 text-accent-gold text-xs font-bold uppercase tracking-wider mb-6 backdrop-blur-md animate-fade-in">
                <TrendingUp className="w-3.5 h-3.5" /> Pakistan's #1 Real Estate Platform
              </div>
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold text-white leading-[1.1] mb-6 drop-shadow-lg">
                Find Your <span className="text-gradient-gold">Perfect</span> Property
              </h1>
              <p className="text-gray-300 text-base md:text-lg leading-relaxed max-w-2xl mx-auto drop-shadow-md">
                Browse thousands of verified listings across all major cities. Buy, sell, or rent with confidence.
              </p>
            </div>
            <div className="max-w-4xl mx-auto">
              <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-1 shadow-2xl border border-white/10">
                <SearchFilters horizontal={true} />
              </div>
              <div className="flex flex-wrap justify-center gap-2 mt-4">
                {['#DHA Phase 6', '#Bahria Town', '#Gulberg', '#Clifton', '#F-10', '#Model Town'].map((tag) => (
                  <button key={tag} onClick={() => navigate(`/search?q=${encodeURIComponent(tag.replace('#', ''))}`)}
                    className="px-3 py-1.5 rounded-full text-xs font-medium bg-white/10 border border-white/20 text-white/80 hover:bg-white/20 hover:text-white hover:border-accent-gold/50 transition-all duration-200 backdrop-blur-sm"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-center gap-8 mt-10 text-center">
              {[
                { value: '10,000+', label: 'Properties' },
                { value: '500+', label: 'Agents' },
                { value: '50+', label: 'Cities' },
              ].map((stat) => (
                <div key={stat.label}>
                  <div className="text-2xl md:text-3xl font-extrabold text-accent-gold">{stat.value}</div>
                  <div className="text-xs text-gray-400 uppercase tracking-wider mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section-padding bg-white">
        <div className="container-page">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="section-title">Browse by Category</h2>
              <p className="section-subtitle">Find the perfect property type for your needs</p>
            </div>
            <Link to="/search" className="hidden sm:inline-flex items-center gap-1.5 text-sm font-bold text-accent-gold hover:text-accent-gold-dark transition-colors">
              View All <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {categories.map((cat) => (
              <button key={cat.label} onClick={() => navigate(`/search?category=${cat.label}&type=sale`)}
                className="group flex flex-col items-center gap-3 p-6 md:p-8 rounded-2xl bg-white border border-slate-200 hover:border-accent-gold/50 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-xl bg-accent-gold/10 flex items-center justify-center group-hover:bg-accent-gold/20 transition-colors">
                  <cat.icon className="w-6 h-6 text-accent-gold" />
                </div>
                <div className="text-center">
                  <div className="text-sm font-bold text-slate-800">{cat.label}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{cat.count} listings</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="section-padding relative">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1920&q=80" alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-slate-50/95" />
        </div>
        <div className="relative container-page">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-gold/10 text-accent-gold text-xs font-bold uppercase tracking-wider mb-3">
                <Crown className="w-3 h-3" /> Premium Selection
              </div>
              <h2 className="section-title">Featured Properties</h2>
              <p className="section-subtitle">Latest listings from trusted agents across Pakistan</p>
            </div>
            <button onClick={() => navigate('/search')} className="btn-secondary shrink-0">
              View All <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (<PropertyCardSkeleton key={i} />))}
            </div>
          ) : featuredProperties.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProperties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200">
              <Search className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-slate-700 mb-2">No properties yet</h3>
              <p className="text-sm text-slate-500 mb-6 max-w-md mx-auto">Be the first to list your property on Pakistan's premier real estate platform.</p>
              <Link to="/post-property" className="btn-primary">List Your Property</Link>
            </div>
          )}
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="section-padding bg-white">
        <div className="container-page">
          <div className="text-center mb-12">
            <h2 className="section-title">Why Choose <span className="text-accent-gold">REALUXIA GOLD</span></h2>
            <p className="section-subtitle mx-auto">We make property transactions simple, transparent, and secure.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((item, i) => (
              <div key={i} className="group bg-white rounded-2xl border border-slate-200 shadow-sm p-8 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col">
                <div className="w-12 h-12 rounded-xl bg-accent-gold/10 flex items-center justify-center mb-5 group-hover:bg-accent-gold/20 transition-colors">
                  <item.icon className="w-6 h-6 text-accent-gold" />
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-2">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed flex-1">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Cities */}
      <section className="section-padding">
        <div className="container-page">
          <div className="text-center mb-14">
            <h2 className="section-title">Popular Cities</h2>
            <p className="section-subtitle mx-auto">Find properties in major cities across Pakistan</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {cities.map((city) => (
              <button key={city.name} onClick={() => navigate(`/search?city=${city.name}`)}
                className="relative group rounded-2xl overflow-hidden border border-slate-200 hover:border-accent-gold/50 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 aspect-[4/5] md:aspect-[3/4]"
              >
                <img src={city.image} alt={city.name} className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute inset-0 bg-primary-500/20 group-hover:bg-primary-500/10 transition-colors" />
                <div className="relative flex flex-col items-center justify-end h-full pb-5">
                  <MapPin className="w-5 h-5 text-accent-gold mb-1.5" />
                  <div className="text-base font-bold text-white drop-shadow-sm">{city.name}</div>
                  <div className="text-xs text-white/70 drop-shadow-sm mt-0.5">{city.count} listings</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* CTA - Agent Recruitment */}
      <section className="relative py-20 md:py-28 overflow-hidden mt-16 md:mt-24">
        <div className="absolute inset-0">
          <video autoPlay muted loop playsInline poster="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1920&q=80" className="w-full h-full object-cover">
            <source src="https://videos.pexels.com/video-files/8334350/8334350-hd_1920_1080_30fps.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-primary-500/85 to-primary-500/90" />
        </div>
        <div className="relative container-page text-center">
          <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-accent-gold/15 border border-accent-gold/30 text-accent-gold text-xs font-bold uppercase tracking-wider mb-6 backdrop-blur-sm">
            <TrendingUp className="w-3.5 h-3.5" /> Agent Partnership Program
          </div>
          <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-3">Join Our <span className="text-accent-gold">Agent Network</span></h2>
          <p className="text-white/80 text-base md:text-lg mb-8 max-w-2xl mx-auto drop-shadow-sm leading-relaxed">
            List your properties for free, connect with verified buyers directly, and grow your business with Pakistan's most premium real estate platform.
          </p>
          <div className="flex flex-wrap justify-center gap-3 mb-10">
            {[
              { label: 'Zero listing fees', icon: CheckCircle2 },
              { label: 'Direct buyer chat', icon: MessageCircle },
              { label: 'Verified leads only', icon: Shield },
              { label: 'Premium exposure', icon: Crown },
            ].map((benefit) => (
              <div key={benefit.label} className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 border border-white/10 text-white/90 text-sm backdrop-blur-sm">
                <benefit.icon className="w-4 h-4 text-accent-gold" />
                {benefit.label}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/auth" className="btn-primary text-base min-w-[220px] px-8 py-3.5 shadow-lg shadow-accent-gold/20 hover:shadow-xl hover:shadow-accent-gold/30">
              Become an Agent Today <ArrowRight className="w-4 h-4" />
            </Link>
            <button onClick={() => navigate('/search')} className="inline-flex items-center justify-center gap-2 min-w-[220px] px-8 py-3.5 rounded-xl font-bold text-white border-2 border-white/30 hover:bg-white/10 hover:border-white/50 active:scale-95 transition-all duration-200">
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
