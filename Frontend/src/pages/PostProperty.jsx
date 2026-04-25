import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {
  MapPin, DollarSign, Layout, Bed, Bath, CheckCircle2,
  Info, Image as ImageIcon, Plus, X, Loader2, Home
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { postFormData } from '../lib/api';

const PostProperty = () => {
  const navigate = useNavigate();
  const { token } = useAuth();
  const [purpose, setPurpose] = useState('sale');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);

  const [formData, setFormData] = useState({
    title: '',
    price: '',
    category: 'House',
    size: '',
    city: 'Lahore',
    location: '',
    address: '',
    beds: '',
    baths: '',
    description: '',
    amenities: [],
  });

  const cities = ['Lahore', 'Islamabad', 'Karachi', 'Rawalpindi', 'Gujranwala', 'Faisalabad', 'Multan'];
  const categories = ['House', 'Flat', 'Plot', 'Commercial', 'Room'];
  const amenityList = ['Parking', 'Pool', 'Gym', 'Garden', 'Gas', 'Security', 'Electricity', 'Water'];

  const handleChange = (field, value) => {
    setFormData((current) => ({ ...current, [field]: value }));
  };

  const toggleAmenity = (amenity) => {
    setFormData((current) => ({
      ...current,
      amenities: current.amenities.includes(amenity)
        ? current.amenities.filter((a) => a !== amenity)
        : [...current.amenities, amenity],
    }));
  };

  const handleFileSelect = useCallback((e) => {
    const files = Array.from(e.target.files);
    if (files.length + selectedFiles.length > 6) {
      setError('Maximum 6 images allowed');
      return;
    }
    const newPreviews = files.map((file) => URL.createObjectURL(file));
    setSelectedFiles((prev) => [...prev, ...files]);
    setPreviewUrls((prev) => [...prev, ...newPreviews]);
    setError('');
  }, [selectedFiles.length]);

  const removeImage = (index) => {
    URL.revokeObjectURL(previewUrls[index]);
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviewUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.title || !formData.price || !formData.location) {
      setError('Please fill in all required fields (Title, Price, Society/Area).');
      return;
    }

    setIsSubmitting(true);

    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('type', purpose);
      data.append('category', formData.category);
      data.append('price', formData.price);
      data.append('city', formData.city);
      data.append('location', formData.location);
      data.append('address', formData.address || '');
      data.append('beds', formData.beds || '0');
      data.append('baths', formData.baths || '0');
      data.append('size', formData.size || '');
      data.append('description', formData.description || '');
      data.append('amenities', JSON.stringify(formData.amenities));

      selectedFiles.forEach((file) => {
        data.append('images', file);
      });

      await postFormData('/properties', data, token);
      setSuccess('Property published successfully!');
      setTimeout(() => navigate('/profile', { replace: true }), 1200);
    } catch (err) {
      setError(err.message || 'Unable to save property.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#030712]">
      <Navbar />

      <main className="pt-32 pb-20">
        <div className="max-w-4xl mx-auto px-4 md:px-6">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
            <h1 className="text-4xl font-extrabold text-white mb-4">
              List Your <span className="premium-gradient-text">Property</span>
            </h1>
            <p className="text-slate-400">
              Fill in the details below to showcase your property to potential buyers across Pakistan.
            </p>
          </motion.div>

          <form className="space-y-8" onSubmit={handleSubmit}>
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
                  <label className="text-sm font-semibold text-slate-300 ml-1">Property Title *</label>
                  <input
                    type="text"
                    placeholder="e.g. Modern 5 Marla House for Sale in DHA"
                    className="input-field"
                    value={formData.title}
                    onChange={(e) => handleChange('title', e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-300 ml-1">Price (PKR) *</label>
                  <div className="relative">
                    <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      placeholder="e.g. 8500000 or 8.5 Crore"
                      className="input-field pl-10"
                      value={formData.price}
                      onChange={(e) => handleChange('price', e.target.value)}
                      required
                    />
                  </div>
                  <p className="text-xs text-slate-600 ml-1">You can write "8.5 Crore" or "45 Lakh"</p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-300 ml-1">Purpose</label>
                  <div className="flex p-1 bg-slate-900 rounded-xl border border-slate-800">
                    <button
                      type="button"
                      onClick={() => setPurpose('sale')}
                      className={`flex-1 py-2 rounded-lg font-bold text-sm transition-all ${purpose === 'sale' ? 'bg-primary-600 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                      Sale
                    </button>
                    <button
                      type="button"
                      onClick={() => setPurpose('rent')}
                      className={`flex-1 py-2 rounded-lg font-bold text-sm transition-all ${purpose === 'rent' ? 'bg-accent-gold text-black' : 'text-slate-400 hover:text-white'}`}
                    >
                      Rent
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-300 ml-1">Property Category</label>
                  <select
                    className="input-field appearance-none"
                    value={formData.category}
                    onChange={(e) => handleChange('category', e.target.value)}
                  >
                    {categories.map((cat) => <option key={cat}>{cat}</option>)}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-300 ml-1">Area Size</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. 1"
                      className="input-field flex-1"
                      value={formData.size}
                      onChange={(e) => handleChange('size', e.target.value)}
                    />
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
                  <select
                    className="input-field appearance-none"
                    value={formData.city}
                    onChange={(e) => handleChange('city', e.target.value)}
                  >
                    {cities.map((city) => <option key={city}>{city}</option>)}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-300 ml-1">Society / Area *</label>
                  <input
                    type="text"
                    placeholder="e.g. DHA Phase 6"
                    className="input-field"
                    value={formData.location}
                    onChange={(e) => handleChange('location', e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-slate-300 ml-1">Exact Address</label>
                  <input
                    type="text"
                    placeholder="e.g. Block K, Street 4, Plot 45"
                    className="input-field"
                    value={formData.address}
                    onChange={(e) => handleChange('address', e.target.value)}
                  />
                </div>
              </div>
            </section>

            {/* Features & Specs */}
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
                    <input
                      type="number"
                      min="0"
                      placeholder="e.g. 4"
                      className="input-field pl-10"
                      value={formData.beds}
                      onChange={(e) => handleChange('beds', e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-300 ml-1">Bathrooms</label>
                  <div className="relative">
                    <Bath className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="number"
                      min="0"
                      placeholder="e.g. 5"
                      className="input-field pl-10"
                      value={formData.baths}
                      onChange={(e) => handleChange('baths', e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-slate-300 ml-1">Description</label>
                  <textarea
                    rows="6"
                    placeholder="Describe your property in detail..."
                    className="input-field resize-none"
                    value={formData.description}
                    onChange={(e) => handleChange('description', e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-sm font-semibold text-slate-300 ml-1">Popular Amenities</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {amenityList.map((amenity) => {
                    const isChecked = formData.amenities.includes(amenity);
                    return (
                      <button
                        key={amenity}
                        type="button"
                        onClick={() => toggleAmenity(amenity)}
                        className={`flex items-center gap-3 p-4 rounded-2xl border transition-all cursor-pointer group text-left ${
                          isChecked
                            ? 'border-primary-500/40 bg-primary-500/10'
                            : 'border-slate-800/50 bg-slate-900/40 hover:border-slate-700'
                        }`}
                      >
                        <div className={`w-5 h-5 rounded border flex items-center justify-center transition-all ${
                          isChecked ? 'border-primary-500 bg-primary-500/20' : 'border-slate-700'
                        }`}>
                          {isChecked && <CheckCircle2 className="w-4 h-4 text-primary-500" />}
                        </div>
                        <span className={`text-sm font-medium ${isChecked ? 'text-white' : 'text-slate-400'}`}>{amenity}</span>
                      </button>
                    );
                  })}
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
                <span className="text-xs text-slate-500 uppercase font-bold tracking-widest">Max 6 images</span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {previewUrls.map((url, idx) => (
                  <div key={idx} className="relative aspect-square rounded-3xl overflow-hidden border border-slate-800 group">
                    <img src={url} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-rose-500"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
                {selectedFiles.length < 6 && (
                  <label className="aspect-square rounded-3xl border-2 border-dashed border-slate-800 flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-primary-500/50 hover:bg-primary-500/5 transition-all text-slate-500 hover:text-primary-500">
                    <input type="file" multiple accept="image/*" className="hidden" onChange={handleFileSelect} />
                    <div className="w-12 h-12 rounded-full bg-slate-900 flex items-center justify-center">
                      <Plus />
                    </div>
                    <span className="text-sm font-bold">Add Photos</span>
                  </label>
                )}
              </div>
            </section>

            {/* Submit */}
            <div className="flex items-center justify-between gap-6 pt-8">
              <button type="button" onClick={() => navigate(-1)} className="btn-secondary px-10">
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary px-16 py-4 text-lg shadow-2xl shadow-primary-500/20 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Publishing...
                  </>
                ) : (
                  'Publish Listing'
                )}
              </button>
            </div>

            {error && (
              <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                {error}
              </motion.div>
            )}
            {success && (
              <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
                {success}
              </motion.div>
            )}
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default PostProperty;

