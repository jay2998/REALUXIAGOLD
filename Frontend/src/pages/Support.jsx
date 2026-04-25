import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { MessageCircle, Mail, Phone, ChevronDown, HelpCircle, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const FAQs = [
  { q: "How do I list my property?", a: "Go to your dashboard, click 'Add Property', fill in the details, and upload high-quality media." },
  { q: "Can I upload videos of the property?", a: "Yes! Our platform supports high-definition video tours to give buyers a better experience." },
  { q: "Is there a service fee?", a: "We offer both free listings and premium featured slots. Check the Pricing page for more details." },
];

const Support = () => {
  const [openFaq, setOpenFaq] = useState(null);

  return (
    <div className="min-h-screen bg-[#030712] text-white font-sans">
      <Navbar />
      <main className="pt-28 pb-20 max-w-4xl mx-auto px-6">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-extrabold mb-4 bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
            How can we help?
          </h1>
          <p className="text-slate-400 text-lg">Our team is available 24/7 to assist with your real estate needs.</p>
        </div>

        {/* Support Channels */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <a href="https://wa.me/yournumber" className="glass-card p-8 rounded-3xl flex flex-col items-center hover:border-primary-500/50 transition-all">
            <MessageCircle className="text-primary-500 mb-4" size={32} />
            <span className="font-bold">WhatsApp</span>
            <span className="text-sm text-slate-500">Live Chat</span>
          </a>
          <a href="mailto:support@realuxia.com" className="glass-card p-8 rounded-3xl flex flex-col items-center hover:border-primary-500/50 transition-all">
            <Mail className="text-primary-500 mb-4" size={32} />
            <span className="font-bold">Email Support</span>
            <span className="text-sm text-slate-500">24h Response Time</span>
          </a>
          <div className="glass-card p-8 rounded-3xl flex flex-col items-center transition-all opacity-80">
            <Phone className="text-primary-500 mb-4" size={32} />
            <span className="font-bold">Call Us</span>
            <span className="text-sm text-slate-500">Mon-Fri (9am-6pm)</span>
          </div>
        </div>

        {/* FAQ Section */}
        <section>
          <h2 className="text-2xl font-bold mb-8 flex items-center gap-2">
            <HelpCircle className="text-primary-500" /> Frequently Asked Questions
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
          <h2 className="text-2xl font-bold mb-8 flex items-center gap-2">
            <Send className="text-primary-500" /> Send Us a Message
          </h2>
          <form className="space-y-6 glass-card p-8 rounded-3xl">
            <div>
              <label htmlFor="contactName" className="block text-sm font-medium text-slate-300 mb-2">Your Name</label>
              <input
                type="text"
                id="contactName"
                className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 focus:ring-primary-500 focus:border-primary-500"
                placeholder="John Doe"
                required
              />
            </div>
            <div>
              <label htmlFor="contactEmail" className="block text-sm font-medium text-slate-300 mb-2">Your Email</label>
              <input
                type="email"
                id="contactEmail"
                className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 focus:ring-primary-500 focus:border-primary-500"
                placeholder="john.doe@example.com"
                required
              />
            </div>
            <div>
              <label htmlFor="contactSubject" className="block text-sm font-medium text-slate-300 mb-2">Subject</label>
              <input
                type="text"
                id="contactSubject"
                className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 focus:ring-primary-500 focus:border-primary-500"
                placeholder="Inquiry about property #123"
                required
              />
            </div>
            <div>
              <label htmlFor="contactMessage" className="block text-sm font-medium text-slate-300 mb-2">Message</label>
              <textarea
                id="contactMessage"
                rows="5"
                className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 focus:ring-primary-500 focus:border-primary-500"
                placeholder="Type your message here..."
                required
              ></textarea>
            </div>
            <button
              type="submit"
              className="btn-primary w-full py-3 rounded-lg shadow-xl shadow-primary-600/20 flex items-center justify-center gap-2"
            >
              <Send size={20} /> Send Message
            </button>
          </form>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Support;