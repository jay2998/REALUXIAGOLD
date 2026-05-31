import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Shield, Lock, Eye, UserCheck, Trash2, Mail } from 'lucide-react';

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen bg-theme-bg text-theme-text relative overflow-hidden">
      {/* Background orbs */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute -top-48 left-1/4 w-96 h-96 bg-orb-primary rounded-full" />
        <div className="absolute -bottom-48 -right-48 w-96 h-96 bg-orb-gold rounded-full" />
      </div>
      <Navbar />
      <main className="pt-32 pb-20 max-w-4xl mx-auto px-4 md:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-16">
          <Shield className="w-12 h-12 text-[#d4af37] mx-auto mb-4" />
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4">
            Privacy <span className="text-[#d4af37]">Policy</span>
          </h1>
          <p className="text-slate-600">Last updated: January 2025</p>
        </div>

        <div className="space-y-12">
          <section className="glass-card p-8 rounded-3xl">
            <div className="flex items-center gap-3 mb-4">
              <Eye className="w-6 h-6 text-[#d4af37]" />
              <h2 className="text-2xl font-bold">Information We Collect</h2>
            </div>
            <p className="text-slate-600 leading-relaxed mb-4">
              When you use Realuxia Gold, we collect information that helps us provide a better real estate experience. This includes:
            </p>
            <ul className="space-y-3 text-slate-600">
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-[#d4af37] mt-2 shrink-0" />
                <span><strong className="text-theme-text">Account Information:</strong> Name, email, phone number, and profile details when you register.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-[#d4af37] mt-2 shrink-0" />
                <span><strong className="text-theme-text">Property Listings:</strong> Details, photos, and location data when you post a property.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-[#d4af37] mt-2 shrink-0" />
                <span><strong className="text-theme-text">Usage Data:</strong> How you interact with our platform, searches, and saved properties.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-[#d4af37] mt-2 shrink-0" />
                <span><strong className="text-theme-text">Device Information:</strong> IP address, browser type, and operating system for security.</span>
              </li>
            </ul>
          </section>

          <section className="glass-card p-8 rounded-3xl">
            <div className="flex items-center gap-3 mb-4">
              <Lock className="w-6 h-6 text-[#d4af37]" />
              <h2 className="text-2xl font-bold">How We Use Your Information</h2>
            </div>
            <p className="text-slate-600 leading-relaxed mb-4">
              Your information is used to power the core functionality of Realuxia Gold:
            </p>
            <ul className="space-y-3 text-slate-600">
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-[#d4af37] mt-2 shrink-0" />
                <span>Connecting buyers and sellers with verified property listings</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-[#d4af37] mt-2 shrink-0" />
                <span>Enabling direct agent contact via WhatsApp and phone</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-[#d4af37] mt-2 shrink-0" />
                <span>Personalizing your search experience with relevant properties</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-[#d4af37] mt-2 shrink-0" />
                <span>Verifying listings to maintain platform trust and safety</span>
              </li>
            </ul>
          </section>

          <section className="glass-card p-8 rounded-3xl">
            <div className="flex items-center gap-3 mb-4">
              <UserCheck className="w-6 h-6 text-[#d4af37]" />
              <h2 className="text-2xl font-bold">Information Sharing</h2>
            </div>
            <p className="text-slate-600 leading-relaxed mb-4">
              We respect your privacy. We do not sell your personal information to third parties. Information is only shared when:
            </p>
            <ul className="space-y-3 text-slate-600">
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-[#d4af37] mt-2 shrink-0" />
                <span>You contact an agent about a property — your name and contact details are shared with that agent</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-[#d4af37] mt-2 shrink-0" />
                <span>Required by law or to protect our legal rights</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-[#d4af37] mt-2 shrink-0" />
                <span>With service providers who help us operate the platform (under strict confidentiality)</span>
              </li>
            </ul>
          </section>

          <section className="glass-card p-8 rounded-3xl">
            <div className="flex items-center gap-3 mb-4">
              <Trash2 className="w-6 h-6 text-[#d4af37]" />
              <h2 className="text-2xl font-bold">Your Rights</h2>
            </div>
            <p className="text-slate-600 leading-relaxed mb-4">
              Under Pakistani data protection laws, you have the right to:
            </p>
            <ul className="space-y-3 text-slate-600">
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-[#d4af37] mt-2 shrink-0" />
                <span>Access and update your personal information</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-[#d4af37] mt-2 shrink-0" />
                <span>Request deletion of your account and associated data</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-[#d4af37] mt-2 shrink-0" />
                <span>Opt-out of marketing communications at any time</span>
              </li>
            </ul>
          </section>

          <section className="glass-card p-8 rounded-3xl">
            <div className="flex items-center gap-3 mb-4">
              <Mail className="w-6 h-6 text-[#d4af37]" />
              <h2 className="text-2xl font-bold">Contact Us</h2>
            </div>
            <p className="text-slate-600 leading-relaxed">
              If you have questions about this Privacy Policy or how we handle your data, please contact us at{' '}
              <a href="mailto:privacy@realuxiagold.com" className="text-[#d4af37] hover:underline">privacy@realuxiagold.com</a>{' '}
              or call us at{' '}
              <a href="tel:+923001234567" className="text-[#d4af37] hover:underline">+92 300 1234567</a>.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PrivacyPolicy;

