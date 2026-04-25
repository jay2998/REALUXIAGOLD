import React, { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  Bath, Bed, Building2, MapPin, Phone, Square, ChevronLeft,
  CheckCircle2, ShieldCheck, Mail, MessageCircle, Share2, Heart,
  ImageOff, Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { PropertyDetailsSkeleton } from '../components/LoadingSkeleton';
import { getJson } from '../lib/api';
import { formatPrice, formatPhone, getWhatsAppLink, truncate } from '../lib/utils';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80';

const PropertyDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImage, setActiveImage] = useState(0);
  const [liked, setLiked] = useState(false);
  const [imgError, setImgError] = useState({});

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError('');
    setActiveImage(0);
    setImgError({});

    const load = async () => {
      try {
        const response = await getJson(`/properties/${id}`);
        if (!ignore) {
          setProperty(response);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Property not found');
          setProperty(null);
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030712]">
        <Navbar />
        <PropertyDetailsSkeleton />
        <Footer />
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="min-h-screen bg-[#030712]">
        <Navbar />
        <main className="pt-28 pb-20 flex items-center justify-center min-h-[60vh]">
          <div className="text-center max-w-md mx-auto px-4">
            <div className="w-20 h-20 bg-slate-900/50 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <ImageOff className="w-10 h-10 text-slate-700" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">Property Not Found</h2>
            <p className="text-slate-500 mb-8">{error || 'This property may have been removed or the link is incorrect.'}</p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => navigate(-1)} className="btn-secondary">
                <ChevronLeft className="w-4 h-4" />
                Go Back
              </button>
              <button onClick={() => navigate('/search')} className="btn-primary">
                Browse Listings
              </button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const images = property.images?.length > 0
    ? property.images.map((img) => img.url)
    : [property.image || FALLBACK_IMAGE];

  const agent = property.agent;
  const priceDisplay = formatPrice(property.price);

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: property.title,
          text: `Check out this property: ${property.title} in ${property.location}`,
          url: window.location.href,
        });
      } catch {
        // User cancelled
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
  };

  return (
    <div className="min-h-screen bg-[#030712]">
      <Navbar />

      <main className="pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-6">
            <button onClick={() => navigate(-1)} className="hover:text-white transition-colors flex items-center gap-1">
              <ChevronLeft className="w-4 h-4" />
              Back
            </button>
            <span>/</span>
            <Link to="/search" className="hover:text-white transition-colors">Properties</Link>
            <span>/</span>
            <span className="text-slate-400 truncate max-w-[200px]">{property.title}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_0.9fr] gap-10">
            <section className="space-y-6">
              {/* Image Gallery */}
              <div className="space-y-3">
                <div className="relative rounded-[2rem] overflow-hidden bg-slate-900 aspect-[16/10]">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activeImage}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      src={images[activeImage]}
                      alt={property.title}
                      onError={() => setImgError((prev) => ({ ...prev, [activeImage]: true }))}
                      className="w-full h-full object-cover"
                    />
                  </AnimatePresence>
                  {imgError[activeImage] && (
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-800">
                      <ImageOff className="w-12 h-12 text-slate-600" />
                    </div>
                  )}
                  <div className="absolute top-4 right-4 flex gap-2">
                    <button
                      onClick={handleShare}
                      className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center text-white hover:bg-primary-600 transition-colors"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setLiked(!liked)}
                      className={`w-10 h-10 rounded-full backdrop-blur-md flex items-center justify-center transition-colors ${
                        liked ? 'bg-rose-500 text-white' : 'bg-black/40 text-white hover:bg-primary-600'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                  <div className="absolute bottom-4 left-4">
                    <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                      property.type === 'sale' ? 'bg-primary-600 text-white' : 'bg-accent-gold text-black'
                    }`}>
                      For {property.type === 'sale' ? 'Sale' : 'Rent'}
                    </span>
                  </div>
                </div>

                {/* Thumbnails */}
                {images.length > 1 && (
                  <div className="flex gap-3 overflow-x-auto pb-2">
                    {images.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActiveImage(idx)}
                        className={`relative shrink-0 w-24 h-16 rounded-xl overflow-hidden border-2 transition-all ${
                          activeImage === idx ? 'border-primary-500' : 'border-transparent hover:border-slate-600'
                        }`}
                      >
                        <img src={img} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Details Card */}
              <div className="glass-card p-8 rounded-[2rem]">
                <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
                  <div className="flex-1">
                    <p className="text-primary-400 font-semibold uppercase tracking-[0.2em] text-sm mb-2">
                      {property.category} · For {property.type}
                    </p>
                    <h1 className="text-3xl md:text-4xl font-bold text-white">{property.title}</h1>
                    <div className="flex items-center gap-2 text-slate-400 mt-3">
                      <MapPin className="w-4 h-4 text-primary-500" />
                      <span>{property.location}, {property.city}</span>
                    </div>
                    {property.address && (
                      <div className="flex items-center gap-2 text-slate-500 text-sm mt-1">
                        <MapPin className="w-3 h-3" />
                        <span>{property.address}</span>
                      </div>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold text-primary-400">{priceDisplay}</div>
                    {property.isVerified && (
                      <span className="inline-flex items-center gap-1 text-xs text-emerald-400 mt-2">
                        <ShieldCheck className="w-3 h-3" />
                        Verified Listing
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="glass-card p-4 rounded-2xl text-center">
                    <Bed className="w-5 h-5 text-primary-500 mb-2 mx-auto" />
                    <p className="text-slate-400 text-sm">Bedrooms</p>
                    <p className="text-white font-semibold text-lg">{property.beds || 0}</p>
                  </div>
                  <div className="glass-card p-4 rounded-2xl text-center">
                    <Bath className="w-5 h-5 text-primary-500 mb-2 mx-auto" />
                    <p className="text-slate-400 text-sm">Bathrooms</p>
                    <p className="text-white font-semibold text-lg">{property.baths || 0}</p>
                  </div>
                  <div className="glass-card p-4 rounded-2xl text-center">
                    <Square className="w-5 h-5 text-primary-500 mb-2 mx-auto" />
                    <p className="text-slate-400 text-sm">Area</p>
                    <p className="text-white font-semibold text-lg">{property.size || 'N/A'}</p>
                  </div>
                  <div className="glass-card p-4 rounded-2xl text-center">
                    <Building2 className="w-5 h-5 text-primary-500 mb-2 mx-auto" />
                    <p className="text-slate-400 text-sm">Category</p>
                    <p className="text-white font-semibold text-lg">{property.category}</p>
                  </div>
                </div>

                {/* Amenities */}
                {property.amenities && property.amenities.length > 0 && (
                  <div className="mt-8">
                    <h2 className="text-xl font-bold text-white mb-4">Amenities</h2>
                    <div className="flex flex-wrap gap-3">
                      {property.amenities.map((amenity) => (
                        <span
                          key={amenity}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900/60 border border-slate-800 text-slate-300 text-sm"
                        >
                          <CheckCircle2 className="w-4 h-4 text-primary-500" />
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-8">
                  <h2 className="text-2xl font-bold text-white mb-4">About This Property</h2>
                  <p className="text-slate-400 leading-7 whitespace-pre-line">
                    {property.description || 'No description provided for this property.'}
                  </p>
                </div>
              </div>
            </section>

            {/* Agent Sidebar */}
            <aside className="space-y-6">
              <div className="glass-card p-8 rounded-[2rem]">
                <h2 className="text-2xl font-bold text-white mb-6">Contact Agent</h2>

                {agent ? (
                  <div className="space-y-6">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-2xl bg-primary-600/20 flex items-center justify-center text-primary-400 text-xl font-bold">
                        {agent.name?.charAt(0).toUpperCase() || 'A'}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-bold text-white">{agent.name}</h3>
                          {agent.role === 'agent' && (
                            <ShieldCheck className="w-4 h-4 text-primary-500" />
                          )}
                        </div>
                        <p className="text-slate-400 text-sm">{agent.role === 'agent' ? 'Verified Agent' : 'Member'}</p>
                      </div>
                    </div>

                    <div className="space-y-3 pt-4 border-t border-slate-800">
                      {agent.phone && (
                        <div className="flex items-center gap-3 text-slate-300">
                          <Phone className="w-4 h-4 text-primary-500" />
                          <span className="text-sm">{formatPhone(agent.phone)}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-3 text-slate-300">
                        <Mail className="w-4 h-4 text-primary-500" />
                        <span className="text-sm">{agent.email}</span>
                      </div>
                    </div>

                    <div className="space-y-3 pt-2">
                      {agent.phone && (
                        <a
                          href={`tel:${agent.phone}`}
                          className="btn-primary w-full"
                        >
                          <Phone className="w-4 h-4" />
                          Call Agent
                        </a>
                      )}
                      {agent.phone && (
                        <a
                          href={getWhatsAppLink(agent.phone, `Hi ${agent.name}, I am interested in your property "${property.title}" on Realuxia Gold.`)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-secondary w-full border-emerald-500/30 hover:bg-emerald-500/10 hover:border-emerald-500/40"
                        >
                          <MessageCircle className="w-4 h-4 text-emerald-400" />
                          WhatsApp
                        </a>
                      )}
                      <Link to="/support" className="btn-secondary w-full">
                        Ask a Question
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <p className="text-slate-500">Agent information unavailable.</p>
                    <Link to="/support" className="btn-secondary w-full mt-4">
                      Contact Support
                    </Link>
                  </div>
                )}
              </div>

              {/* Safety Tips */}
              <div className="glass-card p-6 rounded-[2rem]">
                <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-primary-500" />
                  Safety Tips
                </h3>
                <ul className="space-y-2 text-sm text-slate-400">
                  <li className="flex gap-2">
                    <span className="text-primary-500">•</span>
                    Always visit the property in person before paying.
                  </li>
                  <li className="flex gap-2">
                    <span className="text-primary-500">•</span>
                    Never transfer money without verifying ownership documents.
                  </li>
                  <li className="flex gap-2">
                    <span className="text-primary-500">•</span>
                    Use our WhatsApp chat to keep a record of all communications.
                  </li>
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default PropertyDetails;

