import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import PropertyCard from '../components/PropertyCard';
import SearchFilters from '../components/SearchFilters';
import { PropertyCardSkeleton } from '../components/LoadingSkeleton';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight, Shield, Award, Users, Search, Building2,
  MessageSquare, CheckCircle2, Star, Home as HomeIcon, Square, Store,
  DoorOpen, TrendingUp, ChevronLeft, ChevronRight, Phone,
} from 'lucide-react';
import { getJson } from '../lib/api';

const MapPinIcon = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
    <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const Counter = ({ value, suffix = '' }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
        }
      },
      { threshold: 0.5 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [hasAnimated]);

  useEffect(() => {
    if (!hasAnimated) return;
    let start = 0;
    const duration = 1500;
    const step = Math.max(1, Math.floor(value / 60));
    const timer = setInterval(() => {
      start += step;
      if (start >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, duration / 60);
    return () => clearInterval(timer);
  }, [hasAnimated, value]);

  return (
    <span ref={ref} className="text-slate-800 font-bold text-2xl sm:text-3xl">
      {count}{suffix}
    </span>
  );
};

const Home = () => {
  const navigate = useNavigate();
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  const fallbackProperties = [
    {
      id: 'fallback-1',
      title: 'Luxury 5 Marla House in DHA Phase 6',
      price: '2.8 Crore',
      location: 'DHA Phase 6',
      city: 'Lahore',
      beds: 4,
      baths: 5,
      size: '5 Marla',
      type: 'sale',
      category: 'House',
      image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80'
    },
    {
      id: 'fallback-2',
      title: 'Modern Apartment in Bahria Town',
      price: '1.5 Crore',
      location: 'Bahria Town Sector C',
      city: 'Islamabad',
      beds: 3,
      baths: 3,
      size: '1,800 sq ft',
      type: 'sale',
      category: 'Flat',
      image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80'
    },
    {
      id: 'fallback-3',
      title: '10 Marla Corner Plot for Sale',
      price: '75 Lakh',
      location: 'Gulberg III',
      city: 'Lahore',
      beds: 0,
      baths: 0,
      size: '10 Marla',
      type: 'sale',
      category: 'Plot',
      image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80'
    },
    {
      id: 'fallback-4',
      title: '2 Kanal Farmhouse with Pool',
      price: '12 Crore',
      location: 'Raiwind Road',
      city: 'Lahore',
      beds: 6,
      baths: 7,
      size: '2 Kanal',
      type: 'sale',
      category: 'House',
      image: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&q=80'
    },
    {
      id: 'fallback-5',
      title: 'Commercial Shop in Saddar',
      price: '45 Lakh',
      location: 'Saddar Bazaar',
      city: 'Rawalpindi',
      beds: 0,
      baths: 1,
      size: '250 sq ft',
      type: 'sale',
      category: 'Commercial',
      image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80'
    },
    {
      id: 'fallback-6',
      title: 'Furnished Studio for Rent',
      price: '35,000/month',
      location: 'Clifton Block 5',
      city: 'Karachi',
      beds: 1,
      baths: 1,
      size: '600 sq ft',
      type: 'rent',
      category: 'Flat',
      image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&q=80'
    }
  ];

  const [featuredProperties, setFeaturedProperties] = useState(fallbackProperties);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: fallbackProperties.length, cities: 4, agents: 6 });

  const howItWorks = [
    {
      title: 'Search Your Property',
      description: 'Browse thousands of verified listings in Pakistan\'s most elite societies using advanced filters.',
      icon: Search,
      color: 'text-blue-500'
    },
    {
      title: 'Connect with Agents',
      description: 'Contact verified agents directly via WhatsApp or our built-in secure messaging system.',
      icon: MessageSquare,
      color: 'text-[#d4af37]'
    },
    {
      title: 'Close Your Deal',
      description: 'Finalize the paperwork with professional guidance and step into your new dream property.',
      icon: CheckCircle2,
      color: 'text-emerald-500'
    }
  ];

  const testimonials = [
    { name: 'Ahmed Hassan', role: 'Premium Agent', content: 'Realuxia Gold has transformed my real estate business. The quality of leads is unparalleled in Pakistan.', avatar: 'https://i.pravatar.cc/150?u=ahmed' },
    { name: 'Sara Khan', role: 'Home Buyer', content: 'I found my dream house in Bahria Town within a week. The manual verification gives so much peace of mind.', avatar: 'https://i.pravatar.cc/150?u=sara' },
    { name: 'Zaid Malik', role: 'Property Consultant', content: 'The most user-friendly platform for agents. Listing properties is seamless and the interface is premium.', avatar: 'https://i.pravatar.cc/150?u=zaid' },
    { name: 'Maria Ali', role: 'Tenant', content: 'Renting an apartment in DHA was never this easy. I messaged the agent directly and got a response in minutes.', avatar: 'https://i.pravatar.cc/150?u=maria' },
    { name: 'Bilal Sheikh', role: 'Agency Owner', content: 'Our agency has seen a 40% growth since we started using Realuxia Gold. It is the gold standard.', avatar: 'https://i.pravatar.cc/150?u=bilal' }
  ];

  const topAgents = [
    { name: 'Ahmed Hassan', city: 'Lahore', listings: 48, avatar: 'https://i.pravatar.cc/200?u=ahmed' },
    { name: 'Fatima Khan', city: 'Islamabad', listings: 36, avatar: 'https://i.pravatar.cc/200?u=fatima' },
    { name: 'Omar Sheikh', city: 'Karachi', listings: 52, avatar: 'https://i.pravatar.cc/200?u=omar' },
    { name: 'Zara Ali', city: 'Rawalpindi', listings: 29, avatar: 'https://i.pravatar.cc/200?u=zara' },
  ];

  const categories = [
    { icon: HomeIcon, label: 'House', desc: 'Independent homes & villas' },
    { icon: Building2, label: 'Flat', desc: 'Apartments & condos' },
    { icon: Square, label: 'Plot', desc: 'Residential & commercial plots' },
    { icon: Store, label: 'Commercial', desc: 'Shops & offices' },
    { icon: DoorOpen, label: 'Room', desc: 'Hostels & PG accommodations' },
  ];

  const cities = [
    { name: 'Lahore', count: '1,200+' },
    { name: 'Islamabad', count: '850+' },
    { name: 'Karachi', count: '2,100+' },
    { name: 'Rawalpindi', count: '600+' },
    { name: 'Gujranwala', count: '300+' },
    { name: 'Multan', count: '250+' },
  ];

  // Auto-rotate testimonials
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [testimonials.length]);

  useEffect(() => {
    document.title = 'Realuxia Gold | #1 Real Estate Platform in Pakistan';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', 'Discover exclusive luxury listings in DHA, Bahria Town, and Gulberg. Buy, sell, and rent premium properties across Pakistan.');
    }

    let ignore = false;

    const load = async () => {
      try {
        const response = await getJson('/properties');
        if (!ignore && Array.isArray(response)) {
          setFeaturedProperties(response.slice(0, 6));
          const uniqueCities = new Set(response.map(p => p.city).filter(Boolean));
          const uniqueAgents = new Set(response.map(p => p.agentId).filter(Boolean));
          setStats({
            total: response.length,
            cities: uniqueCities.size,
            agents: uniqueAgents.size,
          });
        }
      } catch {
        // Keep fallback state
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="min-h-screen bg-theme-bg text-theme-text">
      <Navbar />

      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center pt-20 overflow-hidden bg-gradient-to-b from-primary-950/5 via-white to-white">
        <div className="absolute inset-0 bg-gradient-to-b from-primary-900/10 via-transparent to-transparent z-0" />
        <div className="absolute inset-0 pointer-events-none z-0">
          <div className="absolute -top-48 -left-48 w-96 h-96 bg-orb-primary rounded-full animate-pulse" />
          <div className="absolute -bottom-48 -right-48 w-[32rem] h-[32rem] bg-orb-gold rounded-full animate-pulse" />
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[40rem] h-[40rem] bg-orb-primary rounded-full animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 relative z-10 w-full">
          <div className="text-center mb-12">
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-block px-4 py-1.5 rounded-full bg-[#d4af37]/10 border border-[#d4af37]/20 text-[#d4af37] font-medium text-sm mb-6"
            >
              #1 Real Estate Platform in Pakistan
            </motion.span>
            <motion.h1
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="text-4xl sm:text-5xl md:text-7xl font-extrabold mb-6 sm:mb-8 leading-tight text-balance"
            >
              Find Your <span className="premium-gradient-text">Dream Home</span> <br className="hidden md:block" />
              In Pakistan's Finest Societies
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-theme-text text-base sm:text-lg md:text-xl max-w-2xl mx-auto mb-8 sm:mb-10"
            >
              Discover exclusive listings in DHA, Bahria Town, Gulberg & more.
              The most trusted platform for buying, selling and renting premium properties across Pakistan.
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="max-w-5xl mx-auto"
          >
            <SearchFilters horizontal={true} />
          </motion.div>

          {/* Quick Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex flex-wrap justify-center gap-6 sm:gap-10 mt-12"
          >
            <div className="flex items-center gap-2.5 bg-white/80 backdrop-blur-sm border border-slate-200/60 rounded-xl px-4 py-2.5 shadow-sm">
              <Building2 className="w-5 h-5 text-[#d4af37]" />
              <span className="text-sm font-medium text-slate-600"><Counter value={stats.total} suffix="+" /> Listings</span>
            </div>
            <div className="flex items-center gap-2.5 bg-white/80 backdrop-blur-sm border border-slate-200/60 rounded-xl px-4 py-2.5 shadow-sm">
              <MapPinIcon className="w-5 h-5 text-[#d4af37]" />
              <span className="text-sm font-medium text-slate-600"><Counter value={stats.cities} /> Cities</span>
            </div>
            <div className="flex items-center gap-2.5 bg-white/80 backdrop-blur-sm border border-slate-200/60 rounded-xl px-4 py-2.5 shadow-sm">
              <Users className="w-5 h-5 text-[#d4af37]" />
              <span className="text-sm font-medium text-slate-600"><Counter value={stats.agents} suffix="+" /> Agents</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="py-16 sm:py-20 bg-gradient-to-b from-slate-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-[#d4af37] font-bold uppercase tracking-widest text-sm">Why Choose Us</span>
            <h2 className="text-3xl sm:text-4xl font-bold mt-2 text-slate-800">Built on <span className="text-[#d4af37]">Trust</span></h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: Shield, title: 'Verified Listings', desc: 'Every property is manually verified to ensure authentic details and real photos.' },
              { icon: Award, title: 'Premium Locations', desc: 'Access to properties in Pakistan\'s most elite housing societies and commercial hubs.' },
              { icon: Users, title: 'Direct Agent Contact', desc: 'Chat or call verified agents directly via WhatsApp. No middlemen, no hidden fees.' },
            ].map((item, i) => (
              <div key={i} className="group flex flex-col items-center gap-4 p-8 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-lg hover:border-[#d4af37]/20 transition-all duration-300 text-center">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#d4af37]/10 to-[#d4af37]/5 flex items-center justify-center border border-[#d4af37]/10 group-hover:scale-110 group-hover:border-[#d4af37]/30 transition-all duration-300">
                  <item.icon className="w-8 h-8 text-[#d4af37]" />
                </div>
                <h3 className="text-slate-800 text-xl font-bold">{item.title}</h3>
                <p className="text-slate-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Explore by Category */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10 sm:mb-12">
            <span className="text-[#d4af37] font-bold uppercase tracking-widest text-sm">Categories</span>
            <h2 className="text-3xl sm:text-4xl font-bold mt-2 text-slate-800">Browse by <span className="text-[#d4af37]">Property Type</span></h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {categories.map((cat) => (
              <button
                key={cat.label}
                onClick={() => navigate(`/search?category=${cat.label}&type=sale`)}
                className="group p-6 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-lg hover:border-[#d4af37]/30 transition-all duration-300 text-center"
              >
                <cat.icon className="w-8 h-8 text-[#d4af37] mx-auto mb-3 group-hover:scale-110 transition-transform" />
                <h4 className="font-bold text-slate-800">{cat.label}</h4>
                <p className="text-xs text-slate-500 mt-1">{cat.desc}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 sm:py-24 bg-gradient-to-b from-slate-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16">
            <span className="text-[#d4af37] font-bold uppercase tracking-widest text-sm">Process</span>
            <h2 className="text-3xl sm:text-4xl font-bold mt-2 text-slate-800">How Realuxia <span className="text-[#d4af37]">Works</span></h2>
            <p className="text-slate-500 mt-4 max-w-xl mx-auto">Three simple steps to find, visit, and secure your next premium property investment.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <div className="hidden lg:block absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent -z-10" />

            {howItWorks.map((step, index) => (
              <motion.div
                key={index}
                whileHover={{ y: -6 }}
                className="group p-10 rounded-[2.5rem] text-center bg-white border border-slate-100 shadow-sm hover:shadow-xl hover:border-[#d4af37]/20 transition-all duration-300"
              >
                <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center mx-auto mb-8 shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-300 ring-1 ring-slate-200/50">
                  <step.icon className={`w-10 h-10 ${step.color}`} />
                </div>
                <div className="w-8 h-8 rounded-full bg-[#d4af37] text-white font-bold text-sm flex items-center justify-center mx-auto -mt-4 mb-6 shadow-md">
                  {index + 1}
                </div>
                <h3 className="text-slate-800 text-xl font-bold mb-4">{step.title}</h3>
                <p className="text-slate-500 leading-relaxed">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-end mb-10 sm:mb-12 gap-6">
            <div>
              <span className="text-[#d4af37] font-bold uppercase tracking-widest text-sm">Featured</span>
              <h2 className="text-3xl sm:text-4xl font-bold mt-2 text-slate-800">Latest Exclusive <span className="text-[#d4af37]">Listings</span></h2>
            </div>
            <button onClick={() => navigate('/search')} className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 hover:border-[#d4af37]/30 transition-all duration-200 shadow-sm text-sm whitespace-nowrap">
              View All
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, i) => (
                <PropertyCardSkeleton key={i} />
              ))}
            </div>
          ) : featuredProperties.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredProperties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white rounded-2xl border border-slate-100 shadow-sm">
              <Search className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-slate-800 mb-2">No properties yet</h3>
              <p className="text-slate-500 mb-6">Be the first to list a property on Realuxia Gold.</p>
              <button onClick={() => navigate('/post-property')} className="btn-primary">
                List Your Property
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Popular Cities */}
      <section className="py-16 sm:py-20 bg-gradient-to-b from-slate-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10 sm:mb-12">
            <span className="text-[#d4af37] font-bold uppercase tracking-widest text-sm">Explore</span>
            <h2 className="text-3xl sm:text-4xl font-bold mt-2 text-slate-800">Popular <span className="text-[#d4af37]">Cities</span></h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {cities.map((city) => (
              <button
                key={city.name}
                onClick={() => navigate(`/search?city=${city.name}&type=sale`)}
                className="p-6 rounded-2xl text-center bg-white border border-slate-100 shadow-sm hover:shadow-lg hover:border-[#d4af37]/40 transition-all duration-300 group"
              >
                <MapPinIcon className="w-8 h-8 text-[#d4af37] mx-auto mb-3 group-hover:scale-110 transition-transform" />
                <h4 className="text-slate-800 font-bold">{city.name}</h4>
                <p className="text-slate-500 text-sm mt-1">{city.count} listings</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials — Auto-rotating Carousel */}
      <section className="py-16 sm:py-24 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16">
            <span className="text-[#d4af37] font-bold uppercase tracking-widest text-sm">Reviews</span>
            <h2 className="text-3xl sm:text-4xl font-bold mt-2 text-slate-800">What Our <span className="text-[#d4af37]">Clients Say</span></h2>
          </div>

          <div className="relative max-w-2xl mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTestimonial}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.4 }}
                className="glass-card p-10 rounded-[2rem] text-center"
              >
                <div className="flex items-center justify-center gap-1 mb-6">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} className="w-5 h-5 text-[#d4af37] fill-[#d4af37]" />
                  ))}
                </div>
                <p className="text-slate-600 italic text-lg mb-8 leading-relaxed">"{testimonials[activeTestimonial].content}"</p>
                <div className="flex items-center justify-center gap-4">
                  <img
                    src={testimonials[activeTestimonial].avatar}
                    alt={testimonials[activeTestimonial].name}
                    className="w-14 h-14 rounded-full object-cover ring-2 ring-[#d4af37]/30"
                  />
                  <div className="text-left">
                    <h4 className="text-slate-800 font-bold text-lg">{testimonials[activeTestimonial].name}</h4>
                    <p className="text-[#d4af37] text-xs font-semibold uppercase tracking-wider">{testimonials[activeTestimonial].role}</p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Carousel Controls */}
            <div className="flex items-center justify-center gap-4 mt-8">
              <button
                onClick={() => setActiveTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length)}
                className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 hover:border-[#d4af37]/40 transition-all shadow-sm"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div className="flex gap-2">
                {testimonials.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveTestimonial(i)}
                    className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${i === activeTestimonial ? 'bg-[#d4af37] w-8' : 'bg-slate-300 hover:bg-slate-400'}`}
                  />
                ))}
              </div>
              <button
                onClick={() => setActiveTestimonial((prev) => (prev + 1) % testimonials.length)}
                className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 hover:border-[#d4af37]/40 transition-all shadow-sm"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Top Agents */}
      <section className="py-16 sm:py-24 bg-gradient-to-b from-slate-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16">
            <span className="text-[#d4af37] font-bold uppercase tracking-widest text-sm">Experts</span>
            <h2 className="text-3xl sm:text-4xl font-bold mt-2 text-slate-800">Meet Our <span className="text-[#d4af37]">Top Agents</span></h2>
            <p className="text-slate-500 mt-4 max-w-xl mx-auto">Pakistan's most trusted real estate professionals, ready to help you find your perfect property.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {topAgents.map((agent, i) => (
              <div key={i} className="glass-card p-6 rounded-2xl text-center group hover:shadow-xl transition-all">
                <img
                  src={agent.avatar}
                  alt={agent.name}
                  className="w-20 h-20 rounded-2xl object-cover mx-auto mb-4 ring-2 ring-[#d4af37]/30 group-hover:ring-4 group-hover:ring-[#d4af37]/50 transition-all"
                />
                <h4 className="text-lg font-bold text-slate-800">{agent.name}</h4>
                <p className="text-[#d4af37] text-sm font-medium">{agent.city}</p>
                <div className="flex items-center justify-center gap-1.5 mt-2 text-slate-500 text-sm">
                  <TrendingUp className="w-4 h-4" />
                  <span>{agent.listings} Listings</span>
                </div>
                <button
                  onClick={() => navigate(`/search?city=${agent.city}`)}
                  className="mt-4 w-full py-2.5 rounded-xl text-sm font-semibold text-primary-600 bg-primary-50 hover:bg-primary-100 border border-primary-200 transition-all"
                >
                  View Listings
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 sm:py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto rounded-[2rem] overflow-hidden relative shadow-2xl">
          <img
            src="https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80"
            className="absolute inset-0 w-full h-full object-cover"
            alt="CTA"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900/95 via-slate-900/80 to-slate-900/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />
          <div className="relative z-10 p-8 sm:p-12 md:p-24 max-w-2xl">
            <span className="inline-block px-3 py-1 rounded-full bg-[#d4af37]/20 border border-[#d4af37]/30 text-[#d4af37] text-xs font-bold uppercase tracking-wider mb-6">For Agents</span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-6">Are you a Real Estate Agent?</h2>
            <p className="text-slate-300 text-lg mb-8 leading-relaxed">
              Join Pakistan's fastest growing property network and showcase your listings to thousands of premium buyers.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/auth" className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-[#d4af37] to-yellow-600 hover:from-yellow-500 hover:to-[#d4af37] transition-all duration-300 shadow-lg shadow-[#d4af37]/30 active:scale-95">
                Become an Agent
              </Link>
              <button onClick={() => navigate('/search')} className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-white bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-all duration-200 active:scale-95">
                Browse Listings
              </button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;
