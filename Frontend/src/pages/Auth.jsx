import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Phone, Eye, EyeOff, Crown, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { postJson } from '../lib/api';
import { useAuth } from '../context/AuthContext';

const cities = ['Lahore', 'Islamabad', 'Karachi', 'Rawalpindi', 'Gujranwala', 'Faisalabad', 'Multan'];

const passwordRules = [
  { label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { label: 'One uppercase letter', test: (p) => /[A-Z]/.test(p) },
  { label: 'One number', test: (p) => /\d/.test(p) },
  { label: 'One special character (@$!%*?&)', test: (p) => /[@$!%*?&]/.test(p) },
];

const Auth = () => {
  const [mode, setMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userType, setUserType] = useState('tenant');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    city: '',
  });

  const navigate = useNavigate();
  const location = useLocation();
  const { signIn } = useAuth();

  const redirectTo = location.state?.from?.pathname || '/';

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const response = await postJson('/auth/login', { email: formData.email, password: formData.password });
      signIn({ token: response.accessToken, user: response.user });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to sign in right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    const allPassed = passwordRules.every((r) => r.test(formData.password));
    if (!allPassed) {
      setError('Password does not meet all requirements above.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await postJson('/auth/register', {
        ...formData,
        role: userType,
        city: formData.city || undefined,
      });
      signIn({ token: response.accessToken, user: response.user });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err?.message || 'Unable to create your account.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white text-theme-text flex items-center justify-center p-4 relative overflow-hidden">
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute -top-48 -right-48 w-96 h-96 bg-orb-primary rounded-full" />
        <div className="absolute -bottom-48 -left-48 w-96 h-96 bg-orb-gold rounded-full" />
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
          <h1 className="text-2xl sm:text-3xl font-bold text-theme-text mb-2">
            {mode === 'login' ? 'Welcome Back' : 'Create Account'}
          </h1>
          <p className="text-slate-500">
            {mode === 'login' ? 'Sign in to your account to continue' : 'Join Pakistan\'s most premium property network'}
          </p>
        </div>

        <div className="bg-white/70 backdrop-blur-xl border border-slate-200/60 rounded-3xl p-8 shadow-lg shadow-black/5">
          {/* Mode Tabs */}
          <div className="flex p-1 bg-slate-100 rounded-2xl mb-6">
            <button
              type="button"
              onClick={() => { setMode('login'); setError(''); }}
              className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all duration-300 ${
                mode === 'login'
                  ? 'bg-accent-gold text-white shadow-md'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setMode('register'); setError(''); }}
              className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all duration-300 ${
                mode === 'register'
                  ? 'bg-accent-gold text-white shadow-md'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Register
            </button>
          </div>

          {mode === 'register' && (
            <div className="flex p-1 bg-slate-100 rounded-2xl mb-6">
              <button
                type="button"
                onClick={() => setUserType('tenant')}
                className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all duration-300 ${
                  userType === 'tenant'
                    ? 'bg-accent-gold text-white shadow-md'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                I'm a Customer
              </button>
              <button
                type="button"
                onClick={() => setUserType('agent')}
                className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all duration-300 ${
                  userType === 'agent'
                    ? 'bg-accent-gold text-white shadow-md'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                I'm an Agent
              </button>
            </div>
          )}

          <form onSubmit={mode === 'login' ? handleLogin : handleRegister} className="space-y-5">
            {mode === 'register' && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-theme-text ml-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="John Doe"
                    className="input-field pl-12"
                    value={formData.name}
                    onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                    required
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium text-theme-text ml-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="email"
                  placeholder="name@example.com"
                  className="input-field pl-12"
                  value={formData.email}
                  onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between ml-1">
                <label className="text-sm font-medium text-theme-text">Phone Number</label>
                <span className="text-xs text-theme-text">(Optional)</span>
              </div>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="tel"
                  placeholder="+92 3XX XXXXXXX"
                  className="input-field pl-12"
                  value={formData.phone}
                  onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-theme-text ml-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="input-field pl-12 pr-12"
                  value={formData.password}
                  onChange={(e) => setFormData((p) => ({ ...p, password: e.target.value }))}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {mode === 'register' && formData.password.length > 0 && (
                <div className="mt-2 space-y-1">
                  {passwordRules.map((rule) => {
                    const passed = rule.test(formData.password);
                    return (
                      <div key={rule.label} className={`flex items-center gap-2 text-xs transition-colors ${passed ? 'text-emerald-600' : 'text-slate-400'}`}>
                        <CheckCircle2 className={`w-3.5 h-3.5 ${passed ? 'text-emerald-500' : 'text-slate-300'}`} />
                        {rule.label}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {mode === 'register' && (
              <div className="space-y-2">
                <div className="flex justify-between ml-1">
                  <label className="text-sm font-medium text-theme-text">City</label>
                  <span className="text-xs text-theme-text">(Optional)</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {cities.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setFormData((p) => ({ ...p, city: p.city === c ? '' : c }))}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                        formData.city === c
                          ? 'bg-accent-gold border-accent-gold text-white'
                          : 'bg-slate-100 border-slate-200 text-slate-600 hover:border-accent-gold/50'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {mode === 'register' && (
              <div className="flex items-start gap-3 p-1">
                <div className="mt-1">
                  <CheckCircle2 className="w-4 h-4 text-accent-gold" />
                </div>
                <p className="text-xs text-theme-text">
                  By creating an account, you agree to our Terms of Service and Privacy Policy.
                </p>
              </div>
            )}

            <button type="submit" className="btn-primary w-full py-3.5 text-base" disabled={isSubmitting}>
              {isSubmitting
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
            </button>
          </form>

          {error && (
            <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 mt-4">
              {error}
            </div>
          )}

          <div className="pt-6 border-t border-slate-200 text-center mt-6">
            <p className="text-theme-text text-sm">
              {mode === 'login' ? (
                <>Don't have an account?{' '}
                  <button type="button" onClick={() => { setMode('register'); setError(''); }} className="text-accent-gold font-bold hover:opacity-80">
                    Register now
                  </button>
                </>
              ) : (
                <>Already have an account?{' '}
                  <button type="button" onClick={() => { setMode('login'); setError(''); }} className="text-accent-gold font-bold hover:opacity-80">
                    Sign in
                  </button>
                </>
              )}
            </p>
          </div>
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-800 mt-8 transition-colors text-sm"
        >
          <ArrowLeft size={16} />
          Back to Home
        </Link>
      </motion.div>
    </div>
  );
};

export default Auth;
