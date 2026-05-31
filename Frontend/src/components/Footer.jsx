import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Linkedin, Crown, Mail, Phone, MapPin } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-50 border-t border-slate-200 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Brand */}
          <div className="space-y-6">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 bg-gradient-to-br from-accent-gold to-yellow-600 rounded-lg flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                <Crown className="text-white w-5 h-5" />
              </div>
              <span className="text-xl font-outfit font-extrabold tracking-tight">
                <span className="text-slate-800">REALUXIA</span>
                <span className="text-accent-gold">GOLD</span>
              </span>
            </Link>
            <p className="text-slate-500 leading-relaxed">
              Premium real estate platform specializing in luxury properties across Pakistan&apos;s major cities. Find your dream home with ease.
            </p>
            <div className="flex items-center gap-4">
              {[
                { Icon: Facebook, href: '#', label: 'Facebook' },
                { Icon: Twitter, href: '#', label: 'Twitter' },
                { Icon: Instagram, href: '#', label: 'Instagram' },
                { Icon: Linkedin, href: '#', label: 'LinkedIn' },
              ].map(({ Icon, href, label }, i) => (
                <a
                  key={i}
                  href={href}
                  aria-label={label}
                  className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-accent-gold hover:text-white hover:border-accent-gold transition-all duration-300"
                >
                  <Icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-slate-800 font-semibold text-lg mb-6">Explore</h4>
            <ul className="space-y-4">
              <li><Link to="/" className="text-slate-500 hover:text-accent-gold transition-colors">Home</Link></li>
              <li><Link to="/search" className="text-slate-500 hover:text-accent-gold transition-colors">Browse Properties</Link></li>
              <li><Link to="/post-property" className="text-slate-500 hover:text-accent-gold transition-colors">List Property</Link></li>
              <li><Link to="/search" className="text-slate-500 hover:text-accent-gold transition-colors">Find Agents</Link></li>
              <li><Link to="/support" className="text-slate-500 hover:text-accent-gold transition-colors">Support</Link></li>
            </ul>
          </div>

          {/* Cities */}
          <div>
            <h4 className="text-slate-800 font-semibold text-lg mb-6">Major Cities</h4>
            <ul className="space-y-4">
              {[
                { name: 'Lahore', path: '/search?city=Lahore' },
                { name: 'Islamabad', path: '/search?city=Islamabad' },
                { name: 'Karachi', path: '/search?city=Karachi' },
                { name: 'Rawalpindi', path: '/search?city=Rawalpindi' },
                { name: 'Gujranwala', path: '/search?city=Gujranwala' },
              ].map((city) => (
                <li key={city.name}>
                  <Link to={city.path} className="text-slate-500 hover:text-accent-gold transition-colors">
                    {city.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-slate-800 font-semibold text-lg mb-6">Contact Us</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 text-slate-500">
                <MapPin className="w-5 h-5 text-accent-gold shrink-0" />
                <span>Gulberg III, Lahore, Pakistan</span>
              </li>
              <li className="flex items-center gap-3 text-slate-500">
                <Phone className="w-5 h-5 text-accent-gold shrink-0" />
                <a href="tel:+923001234567" className="hover:text-accent-gold transition-colors">+92 300 1234567</a>
              </li>
              <li className="flex items-center gap-3 text-slate-500">
                <Mail className="w-5 h-5 text-accent-gold shrink-0" />
                <a href="mailto:support@realuxiagold.com" className="hover:text-accent-gold transition-colors">support@realuxiagold.com</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4 text-slate-500 text-sm">
          <p>&copy; {currentYear} REALUXIA GOLD. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/privacy" className="hover:text-accent-gold transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-accent-gold transition-colors">Terms of Service</Link>
            <Link to="/cookies" className="hover:text-accent-gold transition-colors">Cookie Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
