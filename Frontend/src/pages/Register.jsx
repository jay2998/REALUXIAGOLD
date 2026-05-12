import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Phone, Eye, EyeOff, Crown, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { postJson } from '../lib/api';
import { useAuth } from '../context/AuthContext';

const cities = ['Lahore', 'Islamabad', 'Karachi', 'Rawalpindi', 'Gujranwala', 'Faisalabad', 'Multan'];

const Register = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [userType, setUserType] = useState('tenant');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    city: ''
  });
  const navigate = useNavigate();
  const { signIn } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const response = await postJson('/auth/register', {
        ...formData,
        role: userType,
      });
      signIn({
        ...response,
        user: {
          ...response.user,
          email: formData.email,
          phone: formData.phone,
        },
      });
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to create your account.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-theme-bg flex items-center justify-center p-4 relative overflow-hidden">

      {/* Background Orbs */}
      <div className="absolute top-0 left-0 w-full h-full z-0 overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-primary-600/10 rounded-full blur-[120px]" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-accent-gold/5 rounded-full blur-[120px]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full relative z-10"
        style={{ maxWidth: typeof window !== 'undefined' ? 450 : undefined }}
      >
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2.5 mb-6 group">
            <div className="w-11 h-11 bg-[#1e3a8a] rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform border-2 border-[#d4af37]">
              <Crown className="text-[#d4af37] w-6 h-6" />
            </div>
            <span className="text-2xl font-outfit font-extrabold tracking-tight">
              <span className="text-white">REALUXIA</span>
              <span className="text-[#d4af37]">GOLD</span>
            </span>
          </Link>
          <h1 className="text-3xl font-bold text-white mb-2">Create Account</h1>
          <p className="text-slate-400">Join Pakistan&apos;s most premium property network</p>
        </div>

        <div className="glass-card p-8 rounded-3xl">
          {/* User Type Selector */}
          <div className="flex p-1 bg-slate-900/80 rounded-2xl mb-8 border border-slate-800">
            <button 
              type="button"
              onClick={() => setUserType('tenant')}
              className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all duration-300 ${
                userType === 'tenant' ? 'bg-primary-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'
              }`}
            >
              I&apos;m a Customer
            </button>
            <button 
              type="button"
              onClick={() => setUserType('agent')}
              className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all duration-300 ${
                userType === 'agent' ? 'bg-primary-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'
              }`}
            >
              I&apos;m an Agent
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300 ml-1">Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input 
                  type="text" 
                  placeholder="John Doe"
                  className="input-field pl-12"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300 ml-1">City</label>
              <div className="flex flex-wrap gap-2">
                {cities.map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setFormData({...formData, city: c})}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                      formData.city === c 
                        ? 'bg-primary-600 border-[#d4af37] text-white' 
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300 ml-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input 
                  type="email" 
                  placeholder="name@example.com"
                  className="input-field pl-12"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between ml-1">
                <label className="text-sm font-medium text-slate-300">Phone Number</label>
                <span className="text-xs text-slate-500">(Optional)</span>
              </div>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input 
                  type="tel" 
                  placeholder="+92 3XX XXXXXXX"
                  className="input-field pl-12"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300 ml-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input 
                  type={showPassword ? "text" : "password"} 
                  placeholder="••••••••"
                  className="input-field pl-12 pr-12"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  required
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <div className="flex items-start gap-3 p-1">
              <div className="mt-1">
                <CheckCircle2 className="w-4 h-4 text-primary-500" />
              </div>
              <p className="text-xs text-slate-400">
                By creating an account, you agree to our Terms of Service and Privacy Policy.
              </p>
            </div>

            <button type="submit" className="btn-primary w-full py-4 text-lg mt-4">
              {isSubmitting ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          {error && (
            <div className="mt-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              {error}
            </div>
          )}

          <div className="mt-8 pt-8 border-t border-slate-800 text-center">
            <p className="text-slate-400">
              Already have an account? {' '}
              <Link to="/login" className="text-primary-400 font-bold hover:text-primary-300">Sign in</Link>
            </p>
          </div>
        </div>

        <Link to="/" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-300 mt-8 transition-colors">
          <ArrowLeft size={18} />
          Back to Home
        </Link>
      </motion.div>
    </div>
  );
};

export default Register;
