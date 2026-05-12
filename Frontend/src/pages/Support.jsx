import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Mail, Phone, ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';

const faqs = [
  {
    question: "How do I list my property on Realuxia Gold?",
    answer: "To list a property, you must register as an 'Agent'. Once logged in, click the 'List Property' button in the navbar to fill in your property details and upload photos."
  },
  {
    question: "Is there a fee for listing a property?",
    answer: "Basic listings are currently free for verified agents. Featured listings, which appear at the top of search results and the home screen, may require a premium subscription."
  },
  {
    question: "How do I contact a property agent?",
    answer: "Every property listing has a 'Contact Agent' section with buttons for direct Phone calls and WhatsApp messaging. You can also use our built-in chat system."
  },
  {
    question: "How does the 'Featured' listing work?",
    answer: "Featured listings are hand-picked or promoted properties that get maximum visibility. Admin users can toggle this status for premium listings."
  }
];

const Support = () => {
  const [openIndex, setOpenIndex] = useState(null);

  return (
    <div className="min-h-screen bg-[#030712] pt-28 pb-12 px-4 relative overflow-hidden">
      {/* Background Polish */}
      <div className="absolute top-0 left-0 w-full h-full z-0 pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-primary-600/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-accent-gold/5 rounded-full blur-[120px]" />
      </div>

      <div className="max-w-4xl mx-auto relative z-10">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-white mb-4">Support & FAQ</h1>
          <p className="text-slate-400 text-lg">How can we help you navigate Pakistan's premium property network?</p>
        </div>

        {/* Contact Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          {[
            { icon: MessageSquare, title: "Live Chat", desc: "Available 24/7", color: "text-blue-400" },
            { icon: Mail, title: "Email Us", desc: "support@realuxiagold.com", color: "text-[#d4af37]" },
            { icon: Phone, title: "Call Support", desc: "+92 309 1566664", color: "text-green-400" },
          ].map((item, i) => (
            <div key={i} className="glass-card p-6 rounded-2xl border border-slate-800 text-center hover:border-slate-700 transition-colors">
              <item.icon className={`w-8 h-8 mx-auto mb-4 ${item.color}`} />
              <h3 className="text-white font-bold mb-1">{item.title}</h3>
              <p className="text-slate-400 text-sm">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* FAQ Accordion */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <HelpCircle className="text-[#d4af37]" />
            Frequently Asked Questions
          </h2>
          {faqs.map((faq, index) => (
            <div key={index} className="glass-card rounded-2xl border border-slate-800 overflow-hidden">
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full px-6 py-5 flex items-center justify-between text-left hover:bg-slate-900/50 transition-colors"
              >
                <span className="text-white font-semibold">{faq.question}</span>
                {openIndex === index ? (
                  <ChevronUp className="text-[#d4af37] w-5 h-5" />
                ) : (
                  <ChevronDown className="text-slate-500 w-5 h-5" />
                )}
              </button>
              {openIndex === index && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  className="px-6 pb-5 text-slate-400 text-sm leading-relaxed"
                >
                  {faq.answer}
                </motion.div>
              )}
            </div>
          ))}
        </div>

        {/* Final CTA */}
        <div className="mt-16 p-8 rounded-3xl bg-gradient-to-r from-[#1e3a8a]/20 to-transparent border border-slate-800 text-center">
          <h3 className="text-xl font-bold text-white mb-2">Still have questions?</h3>
          <p className="text-slate-400 mb-6 text-sm">Our team is ready to assist you with any inquiries regarding property listings or agent verification.</p>
          <button className="btn-primary px-8 py-3">Submit a Ticket</button>
        </div>
      </div>
    </div>
  );
};

export default Support;