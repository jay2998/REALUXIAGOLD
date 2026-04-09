import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { 
  Building2, MapPin, DollarSign, Layout, 
  Bed, Bath, Square, Upload, CheckCircle2, 
  Info, Image as ImageIcon, Plus, X 
} from 'lucide-react';
import { motion } from 'framer-motion';

const PostProperty = () => {
  const [images, setImages] = useState([]);
  
  const cities = ['Lahore', 'Islamabad', 'Karachi', 'Rawalpindi', 'Gujranwala', 'Faisalabad', 'Multan'];
  const categories = ['House', 'Flat', 'Plot', 'Commercial', 'Room'];

  return (
    <div className="min-h-screen bg-[#030712]">
      <Navbar />
      
      <main className="pt-32 pb-20">
        <div className="max-w-4xl mx-auto px-4 md:px-6">
          <div className="mb-12">
            <h1 className="text-4xl font-extrabold text-white mb-4">List Your <span className="premium-gradient-text">Property</span></h1>
            <p className="text-slate-400">Fill in the details below to showcase your property to thousands of potential buyers.</p>
          </div>

          <form className="space-y-8">
            {/* Basic Information */}
            <section className="glass-card p-10 rounded-[2.5rem] space-y-8">
              <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
                <div className="w-10 h-10 bg-primary-500/10 rounded-xl flex items-center justify-center">
                  <Info className="text-primary-500" />
                </div>
                <h2 className="text-2xl font-bold text-white">Basic Information</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-slate-300 ml-1">Property Title</label>
                  <input type="text" placeholder="e.g. Modern 5 Marla House for Sale in DHA" className="input-field" />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-300 ml-1">Price (PKR)</label>
                  <div className="relative">
                    <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input type="number" placeholder="e.g. 50000000" className="input-field pl-10" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-300 ml-1">Purpose</label>
                  <div className="flex p-1 bg-slate-900 rounded-xl border border-slate-800">
                    <button type="button" className="flex-1 py-2 rounded-lg bg-primary-600 text-white font-bold text-sm">Sale</button>
                    <button type="button" className="flex-1 py-2 rounded-lg text-slate-400 font-bold text-sm hover:text-white transition-all">Rent</button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-300 ml-1">Property Category</label>
                  <select className="input-field appearance-none">
                    {categories.map(cat => <option key={cat}>{cat}</option>)}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-300 ml-1">Area Size</label>
                  <div className="flex gap-2">
                    <input type="text" placeholder="e.g. 1" className="input-field flex-1" />
                    <select className="input-field w-32 appearance-none">
                      <option>Kanal</option>
                      <option>Marla</option>
                      <option>Sq. Ft.</option>
                      <option>Sq. Yd.</option>
                    </select>
                  </div>
                </div>
              </div>
            </section>

            {/* Location Details */}
            <section className="glass-card p-10 rounded-[2.5rem] space-y-8">
              <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
                <div className="w-10 h-10 bg-primary-500/10 rounded-xl flex items-center justify-center">
                  <MapPin className="text-primary-500" />
                </div>
                <h2 className="text-2xl font-bold text-white">Location Details</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-300 ml-1">City</label>
                  <select className="input-field appearance-none">
                    {cities.map(city => <option key={city}>{city}</option>)}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-300 ml-1">Society / Area</label>
                  <input type="text" placeholder="e.g. DHA Phase 6" className="input-field" />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-slate-300 ml-1">Exact Address</label>
                  <input type="text" placeholder="e.g. Block K, Street 4, Plot 45" className="input-field" />
                </div>
              </div>
            </section>

            {/* Features & Amenities */}
            <section className="glass-card p-10 rounded-[2.5rem] space-y-8">
              <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
                <div className="w-10 h-10 bg-primary-500/10 rounded-xl flex items-center justify-center">
                  <Layout className="text-primary-500" />
                </div>
                <h2 className="text-2xl font-bold text-white">Features & Specs</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-300 ml-1">Bedrooms</label>
                  <div className="relative">
                    <Bed className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input type="number" placeholder="e.g. 4" className="input-field pl-10" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-300 ml-1">Bathrooms</label>
                  <div className="relative">
                    <Bath className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input type="number" placeholder="e.g. 5" className="input-field pl-10" />
                  </div>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-slate-300 ml-1">Description</label>
                  <textarea rows="6" placeholder="Describe your property in detail..." className="input-field resize-none"></textarea>
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-sm font-semibold text-slate-300 ml-1">Popular Amenities</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {['Parking', 'Pool', 'Gym', 'Garden', 'Gas', 'Security', 'Electricity', 'Water'].map(amenity => (
                    <label key={amenity} className="flex items-center gap-3 p-4 rounded-2xl glass-card cursor-pointer hover:bg-slate-900/40 transition-colors group">
                      <input type="checkbox" className="hidden" />
                      <div className="w-5 h-5 rounded border border-slate-700 flex items-center justify-center group-has-[:checked]:border-primary-500 group-has-[:checked]:bg-primary-500/10 transition-all">
                        <CheckCircle2 className="w-4 h-4 text-primary-500 opacity-0 group-has-[:checked]:opacity-100" />
                      </div>
                      <span className="text-sm text-slate-400 group-has-[:checked]:text-white font-medium">{amenity}</span>
                    </label>
                  ))}
                </div>
              </div>
            </section>

            {/* Photos */}
            <section className="glass-card p-10 rounded-[2.5rem] space-y-8">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-500/10 rounded-xl flex items-center justify-center">
                    <ImageIcon className="text-primary-500" />
                  </div>
                  <h2 className="text-2xl font-bold text-white">Photos</h2>
                </div>
                <span className="text-xs text-slate-500 uppercase font-bold tracking-widest">Max 10 images</span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <label className="aspect-square rounded-3xl border-2 border-dashed border-slate-800 flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-primary-500/50 hover:bg-primary-500/5 transition-all text-slate-500 hover:text-primary-500">
                  <input type="file" multiple className="hidden" />
                  <div className="w-12 h-12 rounded-full bg-slate-900 flex items-center justify-center">
                    <Plus />
                  </div>
                  <span className="text-sm font-bold">Add Photos</span>
                </label>
              </div>
            </section>

            <div className="flex items-center justify-between gap-6 pt-8">
              <button type="button" className="btn-secondary px-10">Save as Draft</button>
              <button type="submit" className="btn-primary px-16 py-4 text-lg shadow-2xl shadow-primary-500/20">
                Publish Listing
              </button>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default PostProperty;
