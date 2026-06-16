import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Linkedin, Mail, Phone, MapPin, Crown } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const contactPhone = import.meta.env.VITE_CONTACT_PHONE || '+92 300 1234567';
  const contactEmail = import.meta.env.VITE_CONTACT_EMAIL || 'support@realuxiagold.com';
  const contactAddress = import.meta.env.VITE_CONTACT_ADDRESS || '72-C Gulberg III, Lahore, Pakistan';

  return (
    <footer className="bg-white border-t border-slate-200 dark:bg-slate-900 dark:border-slate-800">
      <div className="container-page py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div className="space-y-5">
            <Link to="/" className="inline-flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-gold to-yellow-600 flex items-center justify-center shadow-sm group-hover:shadow-md group-hover:scale-110 transition-all duration-300">
                <Crown className="w-5 h-5 text-white" />
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-extrabold tracking-tight text-primary-500 dark:text-primary-300">
                  REALUXIA
                </span>
                <span className="text-xl font-extrabold tracking-tight text-accent-gold">
                  GOLD
                </span>
              </div>
            </Link>
            <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-xs">
              Pakistan's trusted real estate platform. Buy, sell, and rent premium properties across all major cities.
            </p>
            <div className="flex items-center gap-3">
              <a href="https://facebook.com/realuxiagold" target="_blank" rel="noopener noreferrer" aria-label="Facebook"
                className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-accent-gold hover:text-white hover:border-accent-gold active:scale-95 transition-all duration-200 dark:bg-slate-800 dark:border-slate-700 dark:hover:bg-accent-gold"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a href="https://twitter.com/realuxiagold" target="_blank" rel="noopener noreferrer" aria-label="X (Twitter)"
                className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-accent-gold hover:text-white hover:border-accent-gold active:scale-95 transition-all duration-200 dark:bg-slate-800 dark:border-slate-700 dark:hover:bg-accent-gold"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
              </a>
              <a href="https://instagram.com/realuxiagold" target="_blank" rel="noopener noreferrer" aria-label="Instagram"
                className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-accent-gold hover:text-white hover:border-accent-gold active:scale-95 transition-all duration-200 dark:bg-slate-800 dark:border-slate-700 dark:hover:bg-accent-gold"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a href="https://linkedin.com/company/realuxiagold" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"
                className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-accent-gold hover:text-white hover:border-accent-gold active:scale-95 transition-all duration-200 dark:bg-slate-800 dark:border-slate-700 dark:hover:bg-accent-gold"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-slate-800 dark:text-slate-200 font-bold text-sm mb-5 uppercase tracking-wider">Explore</h4>
            <ul className="space-y-3.5">
              <li><Link to="/" className="text-slate-500 dark:text-slate-400 text-sm hover:text-accent-gold transition-colors">Home</Link></li>
              <li><Link to="/search" className="text-slate-500 dark:text-slate-400 text-sm hover:text-accent-gold transition-colors">Browse Properties</Link></li>
              <li><Link to="/post-property" className="text-slate-500 dark:text-slate-400 text-sm hover:text-accent-gold transition-colors">List Property</Link></li>
              <li><Link to="/agents" className="text-slate-500 dark:text-slate-400 text-sm hover:text-accent-gold transition-colors">Find Agents</Link></li>
              <li><Link to="/support" className="text-slate-500 dark:text-slate-400 text-sm hover:text-accent-gold transition-colors">Support & FAQ</Link></li>
            </ul>
          </div>

          {/* Cities */}
          <div>
            <h4 className="text-slate-800 dark:text-slate-200 font-bold text-sm mb-5 uppercase tracking-wider">Major Cities</h4>
            <ul className="space-y-3.5">
              {['Lahore', 'Islamabad', 'Karachi', 'Rawalpindi', 'Gujranwala', 'Faisalabad'].map((city) => (
                <li key={city}>
                  <Link to={`/search?city=${city}`} className="text-slate-500 dark:text-slate-400 text-sm hover:text-accent-gold transition-colors">
                    {city}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-slate-800 dark:text-slate-200 font-bold text-sm mb-5 uppercase tracking-wider">Contact Us</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 text-slate-500 dark:text-slate-400 text-sm">
                <MapPin className="w-4 h-4 text-accent-gold shrink-0 mt-0.5" />
                <a
                  href="https://maps.google.com/?q=Gulberg+III+Lahore+Pakistan"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-accent-gold transition-colors"
                >
                  {contactAddress}
                </a>
              </li>
              <li className="flex items-center gap-3 text-slate-500 dark:text-slate-400 text-sm">
                <Phone className="w-4 h-4 text-accent-gold shrink-0" />
                <a href={`tel:${contactPhone.replace(/\s/g, '')}`} className="hover:text-accent-gold transition-colors">{contactPhone}</a>
              </li>
              <li className="flex items-center gap-3 text-slate-500 dark:text-slate-400 text-sm">
                <Mail className="w-4 h-4 text-accent-gold shrink-0" />
                <a href={`mailto:${contactEmail}`} className="hover:text-accent-gold transition-colors">{contactEmail}</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-slate-400 dark:text-slate-500 text-xs">&copy; {currentYear} REALUXIA GOLD. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/privacy" className="text-slate-400 dark:text-slate-500 text-xs hover:text-accent-gold transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="text-slate-400 dark:text-slate-500 text-xs hover:text-accent-gold transition-colors">Terms of Service</Link>
            <Link to="/cookies" className="text-slate-400 dark:text-slate-500 text-xs hover:text-accent-gold transition-colors">Cookie Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
