import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { HelpCircle, Mail, Phone, MessageSquare, ChevronDown, Send, Globe, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const FAQItem = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <div className="glass-card rounded-2xl overflow-hidden mb-4 transition-all">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-6 text-left flex justify-between items-center gap-4 hover:bg-slate-900/40 transition-colors"
      >
        <span className="text-white font-bold">{question}</span>
        <ChevronDown className={`w-5 h-5 text-primary-500 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="p-6 pt-0 text-slate-400 leading-relaxed border-t border-slate-800/50 mt-4">
              {answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Support = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('General Inquiry');
  const [message, setMessage] = useState('');

  // Existing FAQs
  const faqs = [
    {
      question: "How do I list my property?",
      answer: "To list your property, you need to register as an Agent or a Private Seller. Once logged in, click on the 'List Property' button in the navigation bar, fill in the details, upload photos, and submit for verification."
    },
    {
      question: "Is there a fee for listing?",
      answer: "Standard listings are currently free for individual sellers. For agents and premium featured listings, we offer various packages. Please contact our sales team for more details."
    },
    {
      question: "How can I contact a property agent?",
      answer: "On any property detail page, you will find the agent's contact details, including their phone number and WhatsApp link. You can also send a direct enquiry through the form provided on the page."
    },
    {
      question: "Are the property prices negotiable?",
      answer: "Most prices listed are indicative. We recommend contacting the agent or owner directly to discuss price negotiations and payment plans."
    }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    // In a real application, you would send this data to a backend API
    console.log({ fullName, email, subject, message });
    alert('Message sent successfully! We will get back to you shortly.');
  };

  return (
    <div className="min-h-screen bg-[#030712]">
      <Navbar />
      
      <main className="pt-32 pb-20">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          
          <div className="text-center mb-20">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-5xl font-extrabold mb-6"
            >
              How can we <span className="premium-gradient-text">help you?</span>
            </motion.h1>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Our team is here to support you in finding your perfect property. 
              Browse our FAQs or reach out directly.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            
            {/* FAQs */}
            <div>
              <div className="flex items-center gap-3 mb-8">
                <HelpCircle className="w-8 h-8 text-primary-500" />
                <h2 className="text-3xl font-bold text-white">Frequently Asked Questions</h2>
              </div>
              <div className="space-y-4">
                {faqs.map((faq, i) => (
                  <FAQItem key={i} {...faq} />
                ))}
              </div>
            </div>

            {/* Contact Form */}
            <div className="glass-card p-10 rounded-3xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary-600/10 rounded-full blur-3xl" />
              
              <h2 className="text-3xl font-bold text-white mb-8">Get in Touch</h2>
              <form className="space-y-6" onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300 ml-1">Full Name</label>
                    <input 
                      type="text" 
                      placeholder="John Doe" 
                      className="input-field" 
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300 ml-1">Email</label>
                    <input 
                      type="email" 
                      placeholder="john@example.com" 
                      className="input-field" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300 ml-1">Subject</label>
                  <select 
                    className="input-field appearance-none"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                  >
                    <option>General Inquiry</option>
                    <option>Property Support</option>
                    <option>Agent Registration</option>
                    <option>Technical Issue</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300 ml-1">Message</label>
                  <textarea 
                    rows="5" 
                    placeholder="How can we help you?" 
                    className="input-field resize-none"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                  ></textarea>
                </div>
                <button className="btn-primary w-full py-4 text-lg">
                  <Send className="w-5 h-5" />
                  Send Message
                </button>
              </form>
            </div>

          </div>

          {/* Contact Details */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24">
            <div className="glass-card p-8 rounded-3xl text-center flex flex-col items-center">
              <div className="w-14 h-14 bg-primary-500/10 rounded-2xl flex items-center justify-center mb-6">
                <Mail className="w-7 h-7 text-primary-500" />
              </div>
              <h3 className="text-white font-bold text-xl mb-2">Email Us</h3>
              <p className="text-slate-400">support@realuxiagold.com</p>
              <p className="text-primary-400 font-medium mt-auto pt-4">Reply within 24 hours</p>
            </div>
            <div className="glass-card p-8 rounded-3xl text-center flex flex-col items-center">
              <div className="w-14 h-14 bg-primary-500/10 rounded-2xl flex items-center justify-center mb-6">
                <Phone className="w-7 h-7 text-primary-500" />
              </div>
              <h3 className="text-white font-bold text-xl mb-2">Call Us</h3>
              <p className="text-slate-400">+92 300 0000000</p>
              <p className="text-primary-400 font-medium mt-auto pt-4">Mon - Sat, 9am - 6pm</p>
            </div>
            <div className="glass-card p-8 rounded-3xl text-center flex flex-col items-center">
              <div className="w-14 h-14 bg-primary-500/10 rounded-2xl flex items-center justify-center mb-6">
                <MapPin className="w-7 h-7 text-primary-500" />
              </div>
              <h3 className="text-white font-bold text-xl mb-2">Our Office</h3>
              <p className="text-slate-400 text-sm">Main Boulevard, Gulberg III, Lahore, Pakistan</p>
              <p className="text-primary-400 font-medium mt-auto pt-4">Visit us anytime</p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Support;
