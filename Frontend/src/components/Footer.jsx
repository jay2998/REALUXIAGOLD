import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Linkedin, Mail, Phone, MapPin, Crown } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white border-t border-slate-200 pt-12 pb-6">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent-gold to-yellow-600 flex items-center justify-center shadow-sm group-hover:shadow-md group-hover:scale-105 transition-all">
                <Crown className="w-5 h-5 text-white" />
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-extrabold tracking-tight text-primary-500 group-hover:text-accent-gold transition-colors">
                  REALUXIA
                </span>
                <span className="text-xl font-extrabold tracking-tight text-accent-gold">
                  GOLD
                </span>
              </div>
            </Link>
            <p className="text-slate-500 text-sm leading-relaxed">
              Pakistan's trusted real estate platform. Buy, sell, and rent properties across all major cities.
            </p>
            <div className="flex items-center gap-3">
              {[
                { Icon: Facebook, href: '#', label: 'Facebook' },
                { Icon: (props) => <svg viewBox="0 0 24 24" className={(props.className || 'w-4 h-4') + ' fill-current'}><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>, href: '#', label: 'X (Twitter)' },
                { Icon: Instagram, href: '#', label: 'Instagram' },
                { Icon: Linkedin, href: '#', label: 'LinkedIn' },
              ].map(({ Icon, href, label }, i) => (
                <a key={i} href={href} aria-label={label}
                  className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-accent-teal hover:text-white hover:border-accent-teal transition-all"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-slate-800 font-bold text-sm mb-4 uppercase tracking-wider">Explore</h4>
            <ul className="space-y-3">
              <li><Link to="/" className="text-slate-500 text-sm hover:text-accent-teal transition-colors">Home</Link></li>
              <li><Link to="/search" className="text-slate-500 text-sm hover:text-accent-teal transition-colors">Browse Properties</Link></li>
              <li><Link to="/post-property" className="text-slate-500 text-sm hover:text-accent-teal transition-colors">List Property</Link></li>
              <li><Link to="/support" className="text-slate-500 text-sm hover:text-accent-teal transition-colors">Support</Link></li>
            </ul>
          </div>

          {/* Cities */}
          <div>
            <h4 className="text-slate-800 font-bold text-sm mb-4 uppercase tracking-wider">Major Cities</h4>
            <ul className="space-y-3">
              {['Lahore', 'Islamabad', 'Karachi', 'Rawalpindi', 'Gujranwala'].map((city) => (
                <li key={city}>
                  <Link to={`/search?city=${city}`} className="text-slate-500 text-sm hover:text-accent-teal transition-colors">
                    {city}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-slate-800 font-bold text-sm mb-4 uppercase tracking-wider">Contact</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-slate-500 text-sm">
                <MapPin className="w-4 h-4 text-accent-teal shrink-0 mt-0.5" />
                <span>Gulberg III, Lahore, Pakistan</span>
              </li>
              <li className="flex items-center gap-2 text-slate-500 text-sm">
                <Phone className="w-4 h-4 text-accent-teal shrink-0" />
                <a href="tel:+923001234567" className="hover:text-accent-teal transition-colors">+92 300 1234567</a>
              </li>
              <li className="flex items-center gap-2 text-slate-500 text-sm">
                <Mail className="w-4 h-4 text-accent-teal shrink-0" />
                <a href="mailto:support@realuxiagold.com" className="hover:text-accent-teal transition-colors">support@realuxiagold.com</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4 text-slate-400 text-xs">
          <p>&copy; {currentYear} REALUXIA GOLD. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="/privacy" className="hover:text-accent-teal transition-colors">Privacy</Link>
            <Link to="/terms" className="hover:text-accent-teal transition-colors">Terms</Link>
            <Link to="/cookies" className="hover:text-accent-teal transition-colors">Cookies</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
