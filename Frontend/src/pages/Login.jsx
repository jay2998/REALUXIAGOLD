import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Crown, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { postJson } from '../lib/api';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn } = useAuth();

  const redirectTo = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const response = await postJson('/auth/login', formData);
      signIn({ token: response.accessToken, user: response.user });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      if (err.message.includes('timed out') || err.message.includes('Network Error')) {
        setError('Cannot reach server. Please check if the Backend is running and Firewall is open.');
      } else {
        setError(err.message || 'Unable to sign in right now.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white text-theme-text flex items-center justify-center p-4 relative overflow-hidden">

      {/* Background Orbs */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute -top-48 -left-48 w-96 h-96 bg-orb-primary rounded-full" />
        <div className="absolute -bottom-48 -right-48 w-96 h-96 bg-orb-gold rounded-full" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2.5 mb-6 group">
            <div className="w-11 h-11 bg-gradient-to-br from-accent-gold to-yellow-600 rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
              <Crown className="text-white w-6 h-6" />
            </div>
            <span className="text-2xl font-outfit font-extrabold tracking-tight">
              <span className="text-theme-text">REALUXIA</span>
              <span className="text-accent-gold">GOLD</span>
            </span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold text-theme-text mb-2">Welcome Back</h1>
          <p className="text-slate-500">Sign in to your account to continue</p>
        </div>

        <div className="bg-white/70 backdrop-blur-xl border border-slate-200/60 rounded-3xl p-8 shadow-lg shadow-black/5">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-medium text-theme-text ml-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="email"
                  placeholder="name@example.com"
                  className="input-field pl-12"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between ml-1">
                <label className="text-sm font-medium text-theme-text">Password</label>
                <button
                  type="button"
                  onClick={() =>
                    alert(
                      'Password reset coming soon. Contact support@realuxiagold.com for assistance.'
                    )
                  }
                  className="text-sm text-accent-gold font-semibold hover:opacity-80 transition-colors"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="input-field pl-12 pr-12"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600">
                {error}
              </div>
            )}

            <button type="submit" className="btn-primary w-full py-3.5 text-base" disabled={isSubmitting}>
              {isSubmitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-200 text-center">
            <p className="text-theme-text text-sm">
              Don't have an account?{' '}
              <Link to="/register" className="text-accent-gold font-bold hover:opacity-80">Register now</Link>
            </p>
          </div>
        </div>

        <Link to="/" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-800 mt-8 transition-colors text-sm">
          <ArrowLeft size={16} />
          Back to Home
        </Link>
      </motion.div>
    </div>
  );
};

export default Login;
