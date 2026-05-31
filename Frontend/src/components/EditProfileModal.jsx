import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Phone, MapPin, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { putJson } from '../lib/api'; // Assuming a PUT endpoint for profile updates

// Zod schema for validation
const profileSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters').max(50, 'Name cannot exceed 50 characters'),
  phone: z.string().optional().refine(
    (val) => !val || /^((\+92)|(0092)|(0))3[0-9]{2}[- ]?[0-9]{7}$/.test(val),
    'Invalid Pakistani phone format (e.g., 03001234567)'
  ),
  city: z.string().optional(),
});

const cities = ['Lahore', 'Islamabad', 'Karachi', 'Rawalpindi', 'Gujranwala', 'Faisalabad', 'Multan'];

const EditProfileModal = ({ isOpen, onClose }) => {
  const { user, token, updateUser } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
      city: user?.city || '',
    },
  });

  // Reset form with current user data when modal opens or user changes
  useEffect(() => {
    if (isOpen && user) {
      reset({
        name: user.name || '',
        phone: user.phone || '',
        city: user.city || '',
      });
    }
  }, [isOpen, user, reset]);

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    setError('');
    try {
      // Assuming a PUT /api/auth/me endpoint for profile updates
      const updatedUser = await putJson('/auth/me', data, token);
      updateUser(updatedUser.user); // Update context with new user data
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.9, y: 50 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 50 }}
            className="glass-card p-8 rounded-3xl w-full max-w-md relative"
          >
            <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X size={20} />
            </button>
            <h2 className="text-3xl font-bold text-theme-text mb-6">Edit Profile</h2>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-600 ml-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                  <input type="text" placeholder="John Doe" className={`input-field pl-12 ${errors.name ? 'border-rose-500' : ''}`} {...register('name')} />
                  {errors.name && <p className="text-xs text-rose-500 ml-1">{errors.name.message}</p>}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-600 ml-1">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                  <input type="tel" placeholder="+92 3XX XXXXXXX" className={`input-field pl-12 ${errors.phone ? 'border-rose-500' : ''}`} {...register('phone')} />
                  {errors.phone && <p className="text-xs text-rose-500 ml-1">{errors.phone.message}</p>}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-600 ml-1">City</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                  <select className="input-field pl-12 appearance-none" {...register('city')}>
                    <option value="">Select City</option>
                    {cities.map(city => <option key={city} value={city}>{city}</option>)}
                  </select>
                </div>
              </div>

              {error && <p className="text-sm text-rose-500 text-center">{error}</p>}

              <button type="submit" className="btn-primary w-full py-3" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Save Changes'}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default EditProfileModal;