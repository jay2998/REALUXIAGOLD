import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import PropertyCard from '../components/PropertyCard';
import SearchFilters from '../components/SearchFilters';
import { motion } from 'framer-motion';
import { ChevronRight, ArrowRight, Shield, Award, Users } from 'lucide-react';

const Home = () => {
  const featuredProperties = [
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
    }
  ];

  return (
    <div className="min-h-screen bg-[#030712]">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center pt-20 overflow-hidden">
        {/* Animated Background Gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-primary-900/20 via-transparent to-transparent z-0" />
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary-600/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute top-1/2 -right-24 w-80 h-80 bg-accent-gold/5 rounded-full blur-[100px] animate-pulse" />
        
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 relative z-10 w-full">
          <div className="text-center mb-12">
            <motion.span 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-block px-4 py-1.5 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-400 font-medium text-sm mb-6"
            >
              Premium Real Estate in Pakistan
            </motion.span>
            <motion.h1 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="text-5xl md:text-7xl font-extrabold mb-8 leading-tight"
            >
              Find Your <span className="premium-gradient-text">Dream Home</span> <br className="hidden md:block" />
              In Pakistan's Finest Societies
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto mb-10"
            >
              Discover exclusive listings in Lahore, Islamabad, Karachi and beyond. 
              The most trusted platform for buying, selling and renting premium properties.
            </motion.p>
          </div>

          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="max-w-4xl mx-auto"
          >
            <SearchFilters horizontal={true} />
          </motion.div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="py-20 border-y border-slate-900 bg-slate-950/30">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-12 text-center text-slate-400">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-2xl glass-card flex items-center justify-center mb-4">
              <Shield className="w-8 h-8 text-primary-500" />
            </div>
            <h3 className="text-white text-xl font-bold">Trusted Platforms</h3>
            <p>Verified listings and agents ensuring a safe transaction every time.</p>
          </div>
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-2xl glass-card flex items-center justify-center mb-4">
              <Award className="w-8 h-8 text-primary-500" />
            </div>
            <h3 className="text-white text-xl font-bold">Premium Locations</h3>
            <p>Access to properties in Pakistan's most elite housing societies.</p>
          </div>
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-2xl glass-card flex items-center justify-center mb-4">
              <Users className="w-8 h-8 text-primary-500" />
            </div>
            <h3 className="text-white text-xl font-bold">Dedicated Support</h3>
            <p>Our experts are here to help you at every step of your journey.</p>
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-24 max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div>
            <span className="text-primary-500 font-bold uppercase tracking-widest text-sm">Featured</span>
            <h2 className="text-4xl font-bold mt-2">Latest Exclusive <span className="text-primary-400">Listings</span></h2>
          </div>
          <button className="btn-secondary">
            View All Properties
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredProperties.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 px-4">
        <div className="max-w-7xl mx-auto rounded-[2rem] overflow-hidden relative">
          <img 
            src="https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80" 
            className="absolute inset-0 w-full h-full object-cover grayscale-[0.2]"
            alt="CTA"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-primary-950 via-primary-950/80 to-transparent" />
          <div className="relative z-10 p-12 md:p-24 max-w-2xl">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">Are you a Real Estate Agent?</h2>
            <p className="text-slate-200 text-lg mb-8">
              Join Pakistan's fastest growing property network and showcase your listings to thousands of premium buyers.
            </p>
            <div className="flex flex-wrap gap-4">
              <button className="btn-primary">Become an Agent</button>
              <button className="btn-secondary">Learn More</button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;
