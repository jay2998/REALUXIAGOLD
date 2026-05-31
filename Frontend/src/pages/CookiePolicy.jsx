import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Cookie, Info, Settings, CheckCircle2, X, ShieldCheck } from 'lucide-react';
import CookieConsent, { Cookies } from "react-cookie-consent";

const CookiePolicy = () => {
  // GDPR State Management: Default to false (opt-in required) or retrieve from storage
  const [preferences, setPreferences] = useState({
    functional: localStorage.getItem('cookie_pref_functional') === 'true',
    analytics: localStorage.getItem('cookie_pref_analytics') === 'true',
  });

  const updatePreference = (type, value) => {
    setPreferences(prev => ({ ...prev, [type]: value }));
    localStorage.setItem(`cookie_pref_${type}`, value);

    if (type === 'analytics' && !value) {
      // GDPR Compliance: Remove Google Analytics cookies if opted out
      Cookies.remove("_ga");
      Cookies.remove("_gid");
      Cookies.remove("_gat");
    }
  };

  return (
    <div className="min-h-screen bg-theme-bg text-theme-text relative overflow-hidden">
      {/* Background orbs */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-1/3 -left-48 w-96 h-96 bg-orb-primary rounded-full" />
        <div className="absolute top-2/3 -right-48 w-96 h-96 bg-orb-gold rounded-full" />
      </div>
      <Navbar />
      <main className="pt-32 pb-20 max-w-4xl mx-auto px-4 md:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-16">
          <Cookie className="w-12 h-12 text-[#d4af37] mx-auto mb-4" />
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4">
            Cookie <span className="text-[#d4af37]">Policy</span>
          </h1>
          <p className="text-slate-600">Last updated: January 2025</p>
        </div>

        <div className="space-y-12">
          <section className="glass-card p-8 rounded-3xl">
            <div className="flex items-center gap-3 mb-4">
              <Info className="w-6 h-6 text-[#d4af37]" />
              <h2 className="text-2xl font-bold">What Are Cookies</h2>
            </div>
            <p className="text-slate-600 leading-relaxed">
              Cookies are small text files that are stored on your device when you visit a website. They help us provide a better browsing experience by remembering your preferences, keeping you logged in, and understanding how you use our platform.
            </p>
          </section>

          <section className="glass-card p-8 rounded-3xl">
            <div className="flex items-center gap-3 mb-4">
              <Settings className="w-6 h-6 text-[#d4af37]" />
              <h2 className="text-2xl font-bold">How We Use Cookies</h2>
            </div>
            <p className="text-slate-600 leading-relaxed mb-4">
              Realuxia Gold uses cookies for the following purposes:
            </p>
            <ul className="space-y-3 text-slate-600">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#d4af37] mt-0.5 shrink-0" />
                <span><strong className="text-theme-text">Essential Cookies:</strong> Required for the platform to function, including login sessions and security features.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#d4af37] mt-0.5 shrink-0" />
                <span><strong className="text-theme-text">Preferences:</strong> Remember your city selection, search filters, and display preferences.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#d4af37] mt-0.5 shrink-0" />
                <span><strong className="text-theme-text">Analytics:</strong> Help us understand how users interact with the platform so we can improve it.</span>
              </li>
              <li className="flex items-start gap-3">
                <X className="w-5 h-5 text-theme-text mt-0.5 shrink-0" />
                <span><strong className="text-theme-text">Marketing:</strong> We do not use cookies for advertising or tracking across other websites.</span>
              </li>
            </ul>
          </section>

          <section className="glass-card p-8 rounded-3xl border border-primary-500/20">
            <div className="flex items-center gap-3 mb-6">
              <ShieldCheck className="w-6 h-6 text-[#d4af37]" />
              <h2 className="text-2xl font-bold">Manage Your Preferences</h2>
            </div>
            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-white/50 rounded-2xl border border-slate-200">
                <div>
                  <h3 className="font-bold text-theme-text">Essential Cookies</h3>
                  <p className="text-sm text-slate-600">Required for technical functionality. Cannot be disabled.</p>
                </div>
                <div className="w-12 h-6 bg-primary-600/30 rounded-full flex items-center justify-end px-1 cursor-not-allowed">
                  <div className="w-4 h-4 bg-white/50 rounded-full" />
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-white/50 rounded-2xl border border-slate-200">
                <div>
                  <h3 className="font-bold text-theme-text">Functional Cookies</h3>
                  <p className="text-sm text-slate-600">Remember your settings and city preferences.</p>
                </div>
                <button 
                  onClick={() => updatePreference('functional', !preferences.functional)}
                  className={`w-12 h-6 rounded-full flex items-center px-1 transition-colors ${preferences.functional ? 'bg-primary-600' : 'bg-slate-200'}`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full transition-transform ${preferences.functional ? 'translate-x-6' : 'translate-x-0'}`} />
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-white/50 rounded-2xl border border-slate-200">
                <div>
                  <h3 className="font-bold text-theme-text">Analytics (Google Analytics)</h3>
                  <p className="text-sm text-slate-600">Help us improve our service by collecting anonymous site traffic data.</p>
                </div>
                <button 
                  onClick={() => updatePreference('analytics', !preferences.analytics)}
                  className={`w-12 h-6 rounded-full flex items-center px-1 transition-colors ${preferences.analytics ? 'bg-primary-600' : 'bg-slate-200'}`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full transition-transform ${preferences.analytics ? 'translate-x-6' : 'translate-x-0'}`} />
                </button>
              </div>
            </div>
          </section>

          <section className="glass-card p-8 rounded-3xl">
            <div className="flex items-center gap-3 mb-4">
              <Settings className="w-6 h-6 text-[#d4af37]" />
              <h2 className="text-2xl font-bold">Managing Your Cookies</h2>
            </div>
            <p className="text-slate-600 leading-relaxed mb-4">
              You can control cookies through your browser settings. Most browsers allow you to:
            </p>
            <ul className="space-y-3 text-slate-600">
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-[#d4af37] mt-2 shrink-0" />
                <span>View cookies stored on your device</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-[#d4af37] mt-2 shrink-0" />
                <span>Delete existing cookies</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-[#d4af37] mt-2 shrink-0" />
                <span>Block cookies from specific websites</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-[#d4af37] mt-2 shrink-0" />
                <span>Block all cookies (may affect platform functionality)</span>
              </li>
            </ul>
            <p className="text-slate-600 leading-relaxed mt-4">
              Please note that disabling essential cookies may prevent you from logging in or using core features of Realuxia Gold.
            </p>
          </section>

          <section className="glass-card p-8 rounded-3xl">
            <div className="flex items-center gap-3 mb-4">
              <Cookie className="w-6 h-6 text-[#d4af37]" />
              <h2 className="text-2xl font-bold">Third-Party Services</h2>
            </div>
            <p className="text-slate-600 leading-relaxed">
              We use third-party services that may set their own cookies, including Cloudinary for image hosting and hosting providers. These services have their own cookie policies which we encourage you to review.
            </p>
          </section>

          <section className="glass-card p-8 rounded-3xl">
            <div className="flex items-center gap-3 mb-4">
              <Info className="w-6 h-6 text-[#d4af37]" />
              <h2 className="text-2xl font-bold">Contact Us</h2>
            </div>
            <p className="text-slate-600 leading-relaxed">
              If you have any questions about our Cookie Policy, please contact us at{' '}
              <a href="mailto:support@realuxiagold.com" className="text-[#d4af37] hover:underline">support@realuxiagold.com</a>.
            </p>
          </section>
        </div>
      </main>

      <CookieConsent
        location="bottom"
        buttonText="Accept All"
        declineButtonText="Manage Settings"
        enableDeclineButton
        cookieName="realuxia_gdpr_consent"
        style={{ background: "#ffffff", borderTop: "1px solid #e2e8f0", padding: "1.5rem" }}
        buttonStyle={{ backgroundColor: "#d4af37", color: "#000", fontWeight: "bold", borderRadius: "0.75rem", padding: "0.75rem 2rem" }}
        declineButtonStyle={{ backgroundColor: "transparent", border: "1px solid #e2e8f0", color: "#64748b", borderRadius: "0.75rem" }}
        expires={150}
        onAccept={() => {
          updatePreference('analytics', true);
          updatePreference('functional', true);
        }}
      >
        <span className="text-sm text-theme-text">
          We use cookies to ensure you get the best experience on Pakistan's #1 Real Estate platform. 
          <Link to="/cookie-policy" className="text-[#d4af37] ml-1 underline">Read Policy</Link>
        </span>
      </CookieConsent>

      <Footer />
    </div>
  );
};

export default CookiePolicy;
