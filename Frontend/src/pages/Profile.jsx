import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import PropertyCard from '../components/PropertyCard';
import { User, Mail, Phone, MapPin, Settings, Heart, Home as HomeIcon, LogOut, Camera, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

const Profile = () => {
  const [activeTab, setActiveTab] = useState('listings'); // or 'favorites'
  const userType = 'agent'; // Mock

  const mockUser = {
    name: 'M. Ahmed Ali',
    email: 'ahmed.ali@example.com',
    phone: '+92 300 1234567',
    city: 'Lahore',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80',
    joined: 'Jan 2024',
    verified: true
  };

  const mockListings = [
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
    }
  ];

  return (
    <div className="min-h-screen bg-[#030712]">
      <Navbar />
      
      <main className="pt-32 pb-20 max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-12">
          
          {/* Sidebar Info */}
          <aside className="lg:w-80 shrink-0">
            <div className="glass-card p-8 rounded-3xl sticky top-32">
              <div className="relative w-32 h-32 mx-auto mb-6">
                <img src={mockUser.avatar} className="w-full h-full rounded-2xl object-cover ring-4 ring-primary-500/20" />
                <button className="absolute -bottom-2 -right-2 w-10 h-10 rounded-xl bg-primary-600 text-white flex items-center justify-center border-4 border-[#030712] hover:bg-primary-500 transition-all">
                  <Camera size={18} />
                </button>
              </div>
              
              <div className="text-center mb-8">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <h2 className="text-2xl font-bold text-white">{mockUser.name}</h2>
                  {mockUser.verified && <ShieldCheck className="w-5 h-5 text-primary-500" />}
                </div>
                <p className="text-primary-500 font-semibold text-sm uppercase tracking-widest">{userType}</p>
                <p className="text-slate-500 text-sm mt-1">Member since {mockUser.joined}</p>
              </div>

              <div className="space-y-4 pt-8 border-t border-slate-800">
                <div className="flex items-center gap-3 text-slate-300">
                  <Mail className="w-5 h-5 text-primary-500" />
                  <span className="text-sm truncate">{mockUser.email}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-300">
                  <Phone className="w-5 h-5 text-primary-500" />
                  <span className="text-sm">{mockUser.phone}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-300">
                  <MapPin className="w-5 h-5 text-primary-500" />
                  <span className="text-sm">{mockUser.city}, Pakistan</span>
                </div>
              </div>

              <div className="mt-12 space-y-2">
                <button className="btn-secondary w-full justify-start gap-3">
                  <Settings size={18} />
                  Edit Profile
                </button>
                <button className="btn-secondary w-full justify-start gap-3 text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/20">
                  <LogOut size={18} />
                  Sign Out
                </button>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1">
            <div className="flex gap-8 mb-8 border-b border-slate-800">
              <button 
                onClick={() => setActiveTab('listings')}
                className={`pb-4 px-2 font-bold text-lg transition-all relative ${activeTab === 'listings' ? 'text-primary-400' : 'text-slate-500 hover:text-slate-300'}`}
              >
                {userType === 'agent' ? 'My Listings' : 'Recent Views'}
                {activeTab === 'listings' && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-1 bg-primary-500 rounded-full" />}
              </button>
              <button 
                onClick={() => setActiveTab('favorites')}
                className={`pb-4 px-2 font-bold text-lg transition-all relative ${activeTab === 'favorites' ? 'text-primary-400' : 'text-slate-500 hover:text-slate-300'}`}
              >
                Saved Properties
                {activeTab === 'favorites' && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-1 bg-primary-500 rounded-full" />}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {activeTab === 'listings' && mockListings.map(p => (
                <PropertyCard key={p.id} property={p} />
              ))}
              {activeTab === 'favorites' && (
                <div className="col-span-2 py-20 text-center">
                  <div className="w-20 h-20 bg-slate-900/50 rounded-3xl flex items-center justify-center mx-auto mb-6">
                    <Heart className="w-10 h-10 text-slate-700" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">No Saved Properties</h3>
                  <p className="text-slate-500 mb-8">You haven't saved any properties yet. Start browsing to find your dream home!</p>
                  <button className="btn-primary">Browse Properties</button>
                </div>
              )}
            </div>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Profile;
