import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {
  MapPin, DollarSign, Layout, Bed, Bath, CheckCircle2, ChevronRight, ChevronLeft,
  Info, Image as ImageIcon, Plus, X, Loader2, Home, ArrowLeft, ArrowRight, Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { postFormData } from '../lib/api';

// Specific validation for Pakistani phone formats (03XX..., +923..., 00923...)
const pakPhoneRegex = /^((\+92)|(0092)|(0))3[0-9]{2}[- ]?[0-9]{7}$/;

const propertySchema = z.object({
  title: z.string().min(10, 'Title must be at least 10 characters'),
  price: z.string().min(1, 'Price is required'),
  type: z.enum(['sale', 'rent']),
  category: z.string(),
  size: z.string().min(1, 'Size is required'),
  sizeUnit: z.enum(['Kanal', 'Marla', 'Sq. Ft.', 'Sq. Yd.']),
  city: z.string(),
  location: z.string().min(3, 'Society or Area is required'),
  address: z.string().optional(),
  beds: z.string().optional(),
  baths: z.string().optional(),
  description: z.string().min(20, 'Please provide a more detailed description (min 20 chars)'),
  contactPhone: z.string().regex(pakPhoneRegex, 'Invalid Pakistani phone format (e.g., 03001234567)'),
  amenities: z.array(z.string()),
});

const PostProperty = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { token } = useAuth();
  
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previews, setPreviews] = useState([]); // { url, file, isExisting }
  const [fileError, setFileError] = useState('');

  const { register, handleSubmit, setValue, watch, reset, trigger, formState: { errors, isValid } } = useForm({
    resolver: zodResolver(propertySchema),
    mode: 'onChange',
    defaultValues: {
      type: 'sale',
      category: 'House',
      city: '',
      sizeUnit: 'Marla',
      amenities: [],
    }
  });

  // Fetch data for Edit Mode
  const { data: existingProperty, isLoading: isFetching } = useQuery({
    queryKey: ['property', id],
    queryFn: () => fetch(`http://localhost:5002/api/properties/${id}`).then(res => res.json()),
    enabled: isEdit,
  });

  useEffect(() => {
    if (existingProperty) {
      reset({
        ...existingProperty,
        price: existingProperty.price.toString(),
        beds: existingProperty.beds?.toString(),
        baths: existingProperty.baths?.toString(),
      });
      if (existingProperty.images) {
        setPreviews(existingProperty.images.map(img => ({ url: img.url, isExisting: true })));
      }
    }
  }, [existingProperty, reset]);

  const purpose = watch('type');
  const selectedAmenities = watch('amenities');
  const currentPrice = watch('price');

  // Price to Word Converter (PKR specific)
  const formatPriceWords = (price) => {
    const num = parseFloat(price);
    if (isNaN(num) || num <= 0) return '';
    if (num >= 10000000) return `${(num / 10000000).toFixed(2)} Crore`;
    if (num >= 100000) return `${(num / 100000).toFixed(2)} Lakh`;
    return num.toLocaleString();
  };

  const cities = ['Lahore', 'Islamabad', 'Karachi', 'Rawalpindi', 'Gujranwala', 'Faisalabad', 'Multan'];
  const societySuggestions = {
    'Lahore': ['DHA Phase 6', 'Bahria Town Sector C', 'Gulberg III', 'Model Town'],
    'Islamabad': ['DHA Phase 2', 'E-7', 'F-6/2', 'Gulberg Residencia'],
    'Karachi': ['Clifton Block 5', 'DHA Phase 8', 'Bahria Town Karachi', 'PECHS'],
  };

  const categories = ['House', 'Flat', 'Plot', 'Commercial', 'Room'];
  const amenityList = ['Parking', 'Pool', 'Gym', 'Garden', 'Gas', 'Security', 'Electricity', 'Water'];

  const toggleAmenity = (amenity) => {
    const current = selectedAmenities;
    const updated = current.includes(amenity)
      ? current.filter((a) => a !== amenity)
      : [...current, amenity];
    setValue('amenities', updated);
  };

  const handleFileSelect = useCallback((e) => {
    setFileError('');
    const files = Array.from(e.target.files);
    if (files.length + previews.length > 6) {
      setFileError('Maximum 6 images allowed');
      return;
    }

    const newEntries = files.map(file => ({
      url: URL.createObjectURL(file),
      file,
      isExisting: false
    }));

    setPreviews(prev => [...prev, ...newEntries]);
  }, [previews.length]);

  const removeImage = (index) => {
    const item = previews[index];
    if (!item.isExisting) URL.revokeObjectURL(item.url);
    setPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const moveImage = (index, direction) => {
    const newPreviews = [...previews];
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= previews.length) return;
    [newPreviews[index], newPreviews[targetIndex]] = [newPreviews[targetIndex], newPreviews[index]];
    setPreviews(newPreviews);
  };

  const nextStep = async () => {
    let fieldsToValidate = [];
    if (currentStep === 1) fieldsToValidate = ['title', 'price', 'type', 'category'];
    if (currentStep === 2) fieldsToValidate = ['city', 'location', 'size', 'sizeUnit'];

    const isStepValid = await trigger(fieldsToValidate);
    if (isStepValid) setCurrentStep(prev => prev + 1);
  };

  const prevStep = () => setCurrentStep(prev => prev - 1);

  const onFormSubmit = async (values) => {
    if (previews.length === 0) {
      setFileError('At least one image is required');
      setCurrentStep(3);
      return;
    }

    setSuccess('');
    setIsSubmitting(true);

    try {
      const data = new FormData();
      // Map all form values to the FormData object
      Object.keys(values).forEach(key => {
        if (key === 'amenities') {
          data.append(key, JSON.stringify(values[key]));
        } else {
          data.append(key, values[key] || '');
        }
      });

      // Fallback for empty numeric-like strings
      if (!values.beds) data.set('beds', '0');
      if (!values.baths) data.set('baths', '0');

      // Separate existing images from new files
      const keepImages = previews.filter(p => p.isExisting).map(p => p.url);
      data.append('keepImages', JSON.stringify(keepImages));

      previews.filter(p => !p.isExisting).forEach((p) => {
        data.append('images', p.file);
      });

      await postFormData(isEdit ? `/properties/${id}` : '/properties', data, token);
      setSuccess('Property published successfully!');
      setTimeout(() => navigate('/profile', { replace: true }), 1200);
    } catch (err) {
      console.error('Submission error:', err);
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
            <div className="flex items-center gap-2 mb-4">
               {[1, 2, 3].map(step => (
                 <div key={step} className="flex items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-colors ${
                      currentStep >= step ? 'bg-primary-600 text-white' : 'bg-slate-800 text-slate-500'
                    }`}>
                      {currentStep > step ? <CheckCircle2 size={16} /> : step}
                    </div>
                    {step < 3 && <div className={`w-12 h-0.5 mx-2 ${currentStep > step ? 'bg-primary-600' : 'bg-slate-800'}`} />}
                 </div>
               ))}
            </div>
            <h1 className="text-4xl font-extrabold text-white mb-4">
              {isEdit ? 'Edit Your' : 'List Your'} <span className="premium-gradient-text">Property</span>
            </h1>
          </motion.div>

          {isFetching ? (
            <div className="py-20 flex justify-center"><Loader2 className="animate-spin text-primary-500" size={40} /></div>
          ) : (
          <form className="space-y-8" onSubmit={handleSubmit(onFormSubmit)}>
            <AnimatePresence mode="wait">
              {currentStep === 1 && (
                <motion.div 
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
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
                    className={`input-field ${errors.title ? 'border-rose-500 ring-rose-500/20' : ''}`}
                    {...register('title')}
                  />
                  {errors.title && <p className="text-xs text-rose-500 ml-1 font-medium">{errors.title.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-300 ml-1">Price (PKR) *</label>
                  <div className="relative">
                    <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      placeholder="e.g. 7500000"
                      className={`input-field pl-10 ${errors.price ? 'border-rose-500' : ''}`}
                      {...register('price')}
                    />
                  </div>
                  {errors.price ? <p className="text-xs text-rose-500 ml-1">{errors.price.message}</p> : (
                    <p className="text-xs text-primary-400 ml-1 font-bold">{formatPriceWords(currentPrice)}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-300 ml-1">Contact Phone *</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      placeholder="03XXXXXXXXX"
                      className={`input-field pl-10 ${errors.contactPhone ? 'border-rose-500' : ''}`}
                      {...register('contactPhone')}
                    />
                  </div>
                  {errors.contactPhone && <p className="text-xs text-rose-500 ml-1 font-medium">{errors.contactPhone.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-300 ml-1">Purpose</label>
                  <div className="flex p-1 bg-slate-900 rounded-xl border border-slate-800">
                    <button
                      type="button"
                      onClick={() => setValue('type', 'sale')}
                      className={`flex-1 py-2 rounded-lg font-bold text-sm transition-all ${purpose === 'sale' ? 'bg-primary-600 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                      Sale
                    </button>
                    <button
                      type="button"
                      onClick={() => setValue('type', 'rent')}
                      className={`flex-1 py-2 rounded-lg font-bold text-sm transition-all ${purpose === 'rent' ? 'bg-accent-gold text-black' : 'text-slate-400 hover:text-white'}`}
                    >
                      Rent
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-300 ml-1">Property Category</label>
                  <select
                    className="input-field appearance-none cursor-pointer"
                    {...register('category')}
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
                      className={`input-field flex-1 ${errors.size ? 'border-rose-500' : ''}`}
                      {...register('size')}
                    />
                    <select className="input-field w-32 appearance-none cursor-pointer" {...register('sizeUnit')}>
                      <option>Kanal</option>
                      <option>Marla</option>
                      <option>Sq. Ft.</option>
                      <option>Sq. Yd.</option>
                    </select>
                  </div>
                  {errors.size && <p className="text-xs text-rose-500 ml-1">{errors.size.message}</p>}
                </div>
              </div>
            </section>
                </motion.div>
              )}

              {currentStep === 2 && (
                <motion.div 
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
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
                    className="input-field appearance-none cursor-pointer"
                    {...register('city')}
                   >
                    {cities.map((city) => <option key={city}>{city}</option>)}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-300 ml-1">Society / Area *</label>
                  <input
                    type="text"
                    placeholder="e.g. DHA Phase 6"
                    className={`input-field ${errors.location ? 'border-rose-500' : ''}`}
                    {...register('location')}
                  />
                  {errors.location && <p className="text-xs text-rose-500 ml-1 font-medium">{errors.location.message}</p>}
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-slate-300 ml-1">Exact Address</label>
                  <input
                    type="text"
                    placeholder="e.g. Block K, Street 4, Plot 45"
                    className="input-field"
                    {...register('address')}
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
                      className="input-field pl-10 appearance-none"
                      {...register('beds')}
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
                      className="input-field pl-10 appearance-none"
                      {...register('baths')}
                    />
                  </div>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-slate-300 ml-1">Description</label>
                  <textarea
                    rows="6"
                    placeholder="Describe your property in detail..."
                    className={`input-field resize-none ${errors.description ? 'border-rose-500' : ''}`}
                    {...register('description')}
                  />
                  {errors.description && <p className="text-xs text-rose-500 ml-1 font-medium">{errors.description.message}</p>}
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-sm font-semibold text-slate-300 ml-1">Popular Amenities</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {amenityList.map((amenity) => {
                    const isChecked = selectedAmenities.includes(amenity);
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
                </motion.div>
              )}

              {currentStep === 3 && (
                <motion.div 
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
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
              {fileError && <p className="text-xs text-rose-500 font-bold tracking-tight mt-2">{fileError}</p>}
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
