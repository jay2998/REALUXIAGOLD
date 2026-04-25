import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Cookie, Info, Settings, CheckCircle2, X } from 'lucide-react';

const CookiePolicy = () => {
  return (
    <div className="min-h-screen bg-[#030712] text-white">
      <Navbar />
      <main className="pt-32 pb-20 max-w-4xl mx-auto px-4 md:px-6 lg:px-8">
        <div className="text-center mb-16">
          <Cookie className="w-12 h-12 text-[#d4af37] mx-auto mb-4" />
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4">
            Cookie <span className="text-[#d4af37]">Policy</span>
          </h1>
          <p className="text-slate-400">Last updated: January 2025</p>
        </div>

        <div className="space-y-12">
          <section className="glass-card p-8 rounded-3xl">
            <div className="flex items-center gap-3 mb-4">
              <Info className="w-6 h-6 text-[#d4af37]" />
              <h2 className="text-2xl font-bold">What Are Cookies</h2>
            </div>
            <p className="text-slate-400 leading-relaxed">
              Cookies are small text files that are stored on your device when you visit a website. They help us provide a better browsing experience by remembering your preferences, keeping you logged in, and understanding how you use our platform.
            </p>
          </section>

          <section className="glass-card p-8 rounded-3xl">
            <div className="flex items-center gap-3 mb-4">
              <Settings className="w-6 h-6 text-[#d4af37]" />
              <h2 className="text-2xl font-bold">How We Use Cookies</h2>
            </div>
            <p className="text-slate-400 leading-relaxed mb-4">
              Realuxia Gold uses cookies for the following purposes:
            </p>
            <ul className="space-y-3 text-slate-400">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#d4af37] mt-0.5 shrink-0" />
                <span><strong className="text-white">Essential Cookies:</strong> Required for the platform to function, including login sessions and security features.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#d4af37] mt-0.5 shrink-0" />
                <span><strong className="text-white">Preferences:</strong> Remember your city selection, search filters, and display preferences.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#d4af37] mt-0.5 shrink-0" />
                <span><strong className="text-white">Analytics:</strong> Help us understand how users interact with the platform so we can improve it.</span>
              </li>
              <li className="flex items-start gap-3">
                <X className="w-5 h-5 text-slate-600 mt-0.5 shrink-0" />
                <span><strong className="text-white">Marketing:</strong> We do not use cookies for advertising or tracking across other websites.</span>
              </li>
            </ul>
          </section>

          <section className="glass-card p-8 rounded-3xl">
            <div className="flex items-center gap-3 mb-4">
              <Settings className="w-6 h-6 text-[#d4af37]" />
              <h2 className="text-2xl font-bold">Managing Your Cookies</h2>
            </div>
            <p className="text-slate-400 leading-relaxed mb-4">
              You can control cookies through your browser settings. Most browsers allow you to:
            </p>
            <ul className="space-y-3 text-slate-400">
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
            <p className="text-slate-400 leading-relaxed mt-4">
              Please note that disabling essential cookies may prevent you from logging in or using core features of Realuxia Gold.
            </p>
          </section>

          <section className="glass-card p-8 rounded-3xl">
            <div className="flex items-center gap-3 mb-4">
              <Cookie className="w-6 h-6 text-[#d4af37]" />
              <h2 className="text-2xl font-bold">Third-Party Services</h2>
            </div>
            <p className="text-slate-400 leading-relaxed">
              We use third-party services that may set their own cookies, including Cloudinary for image hosting and hosting providers. These services have their own cookie policies which we encourage you to review.
            </p>
          </section>

          <section className="glass-card p-8 rounded-3xl">
            <div className="flex items-center gap-3 mb-4">
              <Info className="w-6 h-6 text-[#d4af37]" />
              <h2 className="text-2xl font-bold">Contact Us</h2>
            </div>
            <p className="text-slate-400 leading-relaxed">
              If you have any questions about our Cookie Policy, please contact us at{' '}
              <a href="mailto:support@realuxiagold.com" className="text-[#d4af37] hover:underline">support@realuxiagold.com</a>.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default CookiePolicy;

