import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { MessageCircle, Mail, Phone, ChevronDown, HelpCircle, Send, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const FAQs = [
  { q: "How do I list my property?", a: "Go to Post Property, fill in the details, upload photos, and publish. Your listing will be live instantly." },
  { q: "Can I upload videos of the property?", a: "Currently we support up to 6 high-quality photos per listing. Video support is coming soon!" },
  { q: "Is there a service fee?", a: "Basic listings are completely free. Premium featured slots will be available soon." },
  { q: "How do I contact an agent?", a: "Every property listing has a Contact Agent section with Call and WhatsApp buttons for instant communication." },
  { q: "Is my data secure?", a: "Yes, we use industry-standard encryption and never share your personal information with third parties." },
];

const Support = () => {
  const [openFaq, setOpenFaq] = useState(null);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormSubmitted(true);
    setTimeout(() => {
      setFormSubmitted(false);
      setFormData({ name: '', email: '', subject: '', message: '' });
    }, 3000);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-[#030712] text-white font-sans">
      <Navbar />
      <main className="pt-28 pb-20 max-w-4xl mx-auto px-6">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-extrabold mb-4 text-white">
            How can we <span className="text-[#d4af37]">help?</span>
          </h1>
          <p className="text-slate-400 text-lg">Our team is available to assist with your real estate needs across Pakistan.</p>
        </div>

        {/* Support Channels */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <a
            href="https://wa.me/923001234567?text=Hi%20Realuxia%20Gold%20team%2C%20I%20need%20assistance."
            target="_blank"
            rel="noopener noreferrer"
            className="glass-card p-8 rounded-3xl flex flex-col items-center hover:border-[#d4af37]/50 transition-all group"
          >
            <MessageCircle className="text-[#d4af37] mb-4 group-hover:scale-110 transition-transform" size={32} />
            <span className="font-bold text-white">WhatsApp</span>
            <span className="text-sm text-slate-500">Live Chat</span>
          </a>
          <a href="mailto:support@realuxiagold.com" className="glass-card p-8 rounded-3xl flex flex-col items-center hover:border-[#d4af37]/50 transition-all group">
            <Mail className="text-[#d4af37] mb-4 group-hover:scale-110 transition-transform" size={32} />
            <span className="font-bold text-white">Email Support</span>
            <span className="text-sm text-slate-500">24h Response Time</span>
          </a>
          <a href="tel:+923001234567" className="glass-card p-8 rounded-3xl flex flex-col items-center hover:border-[#d4af37]/50 transition-all group">
            <Phone className="text-[#d4af37] mb-4 group-hover:scale-110 transition-transform" size={32} />
            <span className="font-bold text-white">Call Us</span>
            <span className="text-sm text-slate-500">Mon-Sat (9am-6pm)</span>
          </a>
        </div>

        {/* FAQ Section */}
        <section>
          <h2 className="text-2xl font-bold mb-8 flex items-center gap-2 text-white">
            <HelpCircle className="text-[#d4af37]" /> Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {FAQs.map((faq, i) => (
              <div key={i} className="glass-card rounded-2xl overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full p-5 flex items-center justify-between text-left hover:bg-slate-900/50 transition-colors"
                >
                  <span className="font-medium text-slate-200">{faq.q}</span>
                  <ChevronDown className={`text-slate-500 transition-transform ${openFaq === i ? 'rotate-180' : ''}`} size={20} />
                </button>
                <AnimatePresence>
                  {openFaq === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="px-5 pb-5 text-slate-400 text-sm leading-relaxed"
                    >
                      {faq.a}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </section>

        {/* Contact Form Section */}
        <section className="mt-16">
          <h2 className="text-2xl font-bold mb-8 flex items-center gap-2 text-white">
            <Send className="text-[#d4af37]" /> Send Us a Message
          </h2>
          <form onSubmit={handleSubmit} className="space-y-6 glass-card p-8 rounded-3xl">
            {formSubmitted ? (
              <div className="py-12 text-center">
                <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-white mb-2">Message Sent!</h3>
                <p className="text-slate-400">We will get back to you within 24 hours.</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="contactName" className="block text-sm font-medium text-slate-300 mb-2">Your Name</label>
                    <input
                      type="text"
                      id="contactName"
                      className="input-field"
                      placeholder="John Doe"
                      value={formData.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="contactEmail" className="block text-sm font-medium text-slate-300 mb-2">Your Email</label>
                    <input
                      type="email"
                      id="contactEmail"
                      className="input-field"
                      placeholder="name@example.com"
                      value={formData.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="contactSubject" className="block text-sm font-medium text-slate-300 mb-2">Subject</label>
                  <input
                    type="text"
                    id="contactSubject"
                    className="input-field"
                    placeholder="Inquiry about property listing"
                    value={formData.subject}
                    onChange={(e) => handleChange('subject', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="contactMessage" className="block text-sm font-medium text-slate-300 mb-2">Message</label>
                  <textarea
                    id="contactMessage"
                    rows="5"
                    className="input-field resize-none"
                    placeholder="Type your message here..."
                    value={formData.message}
                    onChange={(e) => handleChange('message', e.target.value)}
                    required
                  ></textarea>
                </div>
                <button
                  type="submit"
                  className="btn-primary w-full py-3 rounded-xl shadow-xl shadow-primary-600/20 flex items-center justify-center gap-2"
                >
                  <Send size={20} /> Send Message
                </button>
              </>
            )}
          </form>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Support;
