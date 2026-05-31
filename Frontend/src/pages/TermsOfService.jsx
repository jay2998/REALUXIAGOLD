import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { FileText, Scale, Home, AlertTriangle, Ban, Mail } from 'lucide-react';

const TermsOfService = () => {
  return (
    <div className="min-h-screen bg-theme-bg text-theme-text relative overflow-hidden">
      {/* Background orbs */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute -top-48 right-1/4 w-96 h-96 bg-orb-primary rounded-full" />
        <div className="absolute -bottom-48 -left-48 w-96 h-96 bg-orb-gold rounded-full" />
      </div>
      <Navbar />
      <main className="pt-32 pb-20 max-w-4xl mx-auto px-4 md:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-16">
          <FileText className="w-12 h-12 text-[#d4af37] mx-auto mb-4" />
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4">
            Terms of <span className="text-[#d4af37]">Service</span>
          </h1>
          <p className="text-slate-600">Last updated: January 2025</p>
        </div>

        <div className="space-y-12">
          <section className="glass-card p-8 rounded-3xl">
            <div className="flex items-center gap-3 mb-4">
              <Scale className="w-6 h-6 text-[#d4af37]" />
              <h2 className="text-2xl font-bold">Acceptance of Terms</h2>
            </div>
            <p className="text-slate-600 leading-relaxed">
              By accessing or using Realuxia Gold, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our platform. These terms apply to all visitors, users, and others who access or use the service.
            </p>
          </section>

          <section className="glass-card p-8 rounded-3xl">
            <div className="flex items-center gap-3 mb-4">
              <Home className="w-6 h-6 text-[#d4af37]" />
              <h2 className="text-2xl font-bold">Using Our Platform</h2>
            </div>
            <p className="text-slate-600 leading-relaxed mb-4">
              Realuxia Gold is a real estate marketplace that connects property buyers, sellers, renters, and agents in Pakistan. When using our platform, you agree to:
            </p>
            <ul className="space-y-3 text-slate-600">
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-[#d4af37] mt-2 shrink-0" />
                <span>Provide accurate and truthful information in all listings and communications</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-[#d4af37] mt-2 shrink-0" />
                <span>Only list properties you are authorized to sell or rent</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-[#d4af37] mt-2 shrink-0" />
                <span>Use real photos and accurate descriptions for all property listings</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-[#d4af37] mt-2 shrink-0" />
                <span>Communicate respectfully with other users and agents</span>
              </li>
            </ul>
          </section>

          <section className="glass-card p-8 rounded-3xl">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="w-6 h-6 text-[#d4af37]" />
              <h2 className="text-2xl font-bold">Prohibited Activities</h2>
            </div>
            <p className="text-slate-600 leading-relaxed mb-4">
              To maintain a safe and trustworthy marketplace, the following activities are strictly prohibited:
            </p>
            <ul className="space-y-3 text-slate-600">
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-[#d4af37] mt-2 shrink-0" />
                <span>Posting fraudulent, misleading, or fake property listings</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-[#d4af37] mt-2 shrink-0" />
                <span>Using the platform for any illegal or unauthorized purpose</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-[#d4af37] mt-2 shrink-0" />
                <span>Harassing, threatening, or discriminating against other users</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-[#d4af37] mt-2 shrink-0" />
                <span>Attempting to hack, disrupt, or damage the platform</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-[#d4af37] mt-2 shrink-0" />
                <span>Scraping or collecting data from the platform without permission</span>
              </li>
            </ul>
          </section>

          <section className="glass-card p-8 rounded-3xl">
            <div className="flex items-center gap-3 mb-4">
              <Ban className="w-6 h-6 text-[#d4af37]" />
              <h2 className="text-2xl font-bold">Account Termination</h2>
            </div>
            <p className="text-slate-600 leading-relaxed">
              We reserve the right to suspend or terminate your account at any time for violations of these terms, fraudulent activity, or any behavior that harms the Realuxia Gold community. Upon termination, your access to the platform will be immediately revoked.
            </p>
          </section>

          <section className="glass-card p-8 rounded-3xl">
            <div className="flex items-center gap-3 mb-4">
              <Scale className="w-6 h-6 text-[#d4af37]" />
              <h2 className="text-2xl font-bold">Limitation of Liability</h2>
            </div>
            <p className="text-slate-600 leading-relaxed">
              Realuxia Gold serves as a platform connecting buyers and sellers. We do not guarantee the accuracy of listings or the conduct of users. All property transactions are between the parties directly. We are not liable for any disputes, losses, or damages arising from transactions made through the platform.
            </p>
          </section>

          <section className="glass-card p-8 rounded-3xl">
            <div className="flex items-center gap-3 mb-4">
              <Mail className="w-6 h-6 text-[#d4af37]" />
              <h2 className="text-2xl font-bold">Contact Us</h2>
            </div>
            <p className="text-slate-600 leading-relaxed">
              For questions about these Terms of Service, please contact us at{' '}
              <a href="mailto:legal@realuxiagold.com" className="text-[#d4af37] hover:underline">legal@realuxiagold.com</a>{' '}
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

export default TermsOfService;

