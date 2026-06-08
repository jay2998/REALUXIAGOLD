import React, { useState, useEffect, useRef } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  Bath, Bed, Building2, MapPin, Phone, Square, ChevronLeft,
  CheckCircle2, ShieldCheck, Mail, MessageCircle, Share2, Heart,
  ImageOff, Loader2, CalendarDays, MessageSquareText, ArrowRight, Send, CheckCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { PropertyDetailsSkeleton } from '../components/LoadingSkeleton';
import { getJson, postJson } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { formatPrice, formatPhone, getWhatsAppLink, truncate } from '../lib/utils';
import { useQuery } from '@tanstack/react-query';
import Lightbox from 'yet-another-react-lightbox';
import 'yet-another-react-lightbox/styles.css';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css'; // Import Leaflet CSS
import L from 'leaflet'; // Import Leaflet library
import moment from 'moment'; // For date formatting
import PropertyCard from '../components/PropertyCard';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80';

const PropertyDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const mapRef = useRef();

  const { 
    data: property, 
    isLoading: loading, 
    error: queryError 
  } = useQuery({
    queryKey: ['property', id],
    queryFn: () => getJson(`/properties/${id}`),
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  const { isAuthenticated, token } = useAuth();

  const [activeImage, setActiveImage] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [imgError, setImgError] = useState({});
  const [isOpen, setIsOpen] = useState(false);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [similarProperties, setSimilarProperties] = useState([]);
  const [loadingSimilar, setLoadingSimilar] = useState(true);
  const [enquiryMsg, setEnquiryMsg] = useState('');
  const [enquiryStatus, setEnquiryStatus] = useState('idle');

  // Reset UI state when navigating to a different property
  useEffect(() => {
    setActiveImage(0);
    setImgError({});
    setIsSaved(false);
  }, [id]);

  // Fetch similar properties (must be before any early returns)
  useEffect(() => {
    if (property?.city && id) {
      setLoadingSimilar(true);
      getJson(`/properties?city=${property.city}&limit=4&excludeId=${id}`)
        .then(data => setSimilarProperties(data.filter(p => p.id !== id))) // Ensure current property is excluded
        .catch(err => console.error("Failed to fetch similar properties:", err))
        .finally(() => setLoadingSimilar(false));
    }
  }, [property?.city, id]);

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-theme-bg">
          <PropertyDetailsSkeleton />
        </div>
        <Footer />
      </>
    );
  }

  const error = queryError?.message;

  if (error || !property) {
    return (
      <div className="min-h-screen bg-theme-bg">
        <Navbar />
        <div className="pt-32 pb-20 max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <div className="glass-card p-12 rounded-[2rem] text-center">
            <div className="w-16 h-16 bg-rose-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4.5c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" /></svg>
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Property Not Found</h2>
            <p className="text-slate-500 mb-6">This property may have been removed or doesn't exist.</p>
            <button onClick={() => navigate('/search')} className="btn-primary">Browse Properties</button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const images = property.images?.length > 0
    ? property.images.map((img) => img.url)
    : [property.image || FALLBACK_IMAGE];

  const agent = property.agent;
  const priceDisplay = formatPrice(property.price);

  // Custom marker icon for Leaflet
  const customMarkerIcon = new L.Icon({
    iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
    iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41] });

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

  const handleSaveToggle = async () => {
    if (!isAuthenticated) {
      navigate('/auth', { state: { from: { pathname: `/property/${id}` } } });
      return;
    }
    try {
      await postJson(`/properties/${id}/save`, {}, token);
      setIsSaved(!isSaved);
    } catch (err) {
      console.error('Failed to toggle save:', err);
    }
  };

  return (
    <div className="min-h-screen bg-theme-bg relative overflow-hidden">
      {/* Background orbs */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-1/4 -left-48 w-96 h-96 bg-orb-primary rounded-full" />
        <div className="absolute -bottom-48 -right-48 w-96 h-96 bg-orb-gold rounded-full" />
      </div>
      <Navbar />

      <main className="pt-28 pb-24 lg:pb-20 relative z-10">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 mb-6 overflow-hidden">
            <button onClick={() => navigate(-1)} className="hover:text-primary-600 transition-colors flex items-center gap-1 shrink-0">
              <ChevronLeft className="w-4 h-4" />
              Back
            </button>
            <span className="shrink-0">/</span>
            <Link to="/search" className="hover:text-primary-600 transition-colors shrink-0">Properties</Link>
            <span className="shrink-0">/</span>
            <span className="text-slate-500 truncate min-w-0">{property.title}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_0.9fr] gap-10 relative">
            <section className="space-y-6">
              {/* Image Gallery */}
              <div className="space-y-3 relative">
                <div className="relative rounded-[2rem] overflow-hidden bg-slate-200 aspect-[16/10]">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activeImage}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      src={images[activeImage]}
                      alt={`${property.title} - Image ${activeImage + 1}`}
                      onError={() => setImgError((prev) => ({ ...prev, [activeImage]: true }))}
                      className="w-full h-full object-cover"
                    />
                  </AnimatePresence>
                  {imgError[activeImage] && (
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-200">
                      <ImageOff className="w-12 h-12 text-slate-600" />
                    </div>
                  )}
                  {/* Lightbox Trigger */}
                  <button
                    onClick={() => { setPhotoIndex(activeImage); setIsOpen(true); }}
                    className="absolute inset-0 z-10 cursor-pointer"
                    aria-label="View full screen image"
                  />

                  <div className="absolute top-4 right-4 flex gap-2">
                    <button
                      onClick={handleShare}
                      className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center text-white hover:bg-primary-600 transition-colors"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={handleSaveToggle}
                      className={`w-10 h-10 rounded-full backdrop-blur-md flex items-center justify-center transition-colors ${
                        isSaved ? 'bg-rose-500 text-white' : 'bg-black/40 text-white hover:bg-primary-600'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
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
                          activeImage === idx ? 'border-primary-500' : 'border-transparent hover:border-slate-300'
                        }`}
                      >
                        <img src={img} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}

                {/* Lightbox */}
                {isOpen && (
                  <Lightbox
                    open={isOpen}
                    close={() => setIsOpen(false)}
                    index={photoIndex}
                    slides={images.map(src => ({ src }))}
                  />
                )}
              </div>

              {/* Details Card */}
              <div className="glass-card p-8 rounded-[2rem]">
                <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
                  <div className="flex-1">
                    <p className="text-primary-600 font-semibold uppercase tracking-[0.2em] text-sm mb-2">
                      {property.category} · For {property.type}
                    </p>
                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-theme-text break-words">{property.title}</h1>
                    <div className="flex items-center gap-2 text-slate-500 mt-3">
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
                    <div className="text-3xl font-bold text-primary-600">{priceDisplay}</div>
                    {property.isVerified && (
                      <span className="inline-flex items-center gap-1 text-xs text-emerald-600 mt-2">
                        <ShieldCheck className="w-3 h-3" />
                        Verified Listing
                      </span>
                    )}
                    <div className="flex items-center gap-2 text-slate-500 text-sm mt-2">
                      <CalendarDays className="w-3 h-3" />
                      <span>Listed: {moment(property.createdAt).format('MMM DD, YYYY')}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="glass-card p-4 rounded-2xl text-center">
                    <Bed className="w-5 h-5 text-primary-500 mb-2 mx-auto" />
                    <p className="text-slate-500 text-sm">Bedrooms</p>
                    <p className="text-theme-text font-semibold text-lg">{property.beds || 0}</p>
                  </div>
                  <div className="glass-card p-4 rounded-2xl text-center">
                    <Bath className="w-5 h-5 text-primary-500 mb-2 mx-auto" />
                    <p className="text-slate-500 text-sm">Bathrooms</p>
                    <p className="text-theme-text font-semibold text-lg">{property.baths || 0}</p>
                  </div>
                  <div className="glass-card p-4 rounded-2xl text-center">
                    <Square className="w-5 h-5 text-primary-500 mb-2 mx-auto" />
                    <p className="text-slate-500 text-sm">Area</p>
                    <p className="text-theme-text font-semibold text-lg">{property.size || 'N/A'}</p>
                  </div>
                  <div className="glass-card p-4 rounded-2xl text-center">
                    <Building2 className="w-5 h-5 text-primary-500 mb-2 mx-auto" />
                    <p className="text-slate-500 text-sm">Category</p>
                    <p className="text-theme-text font-semibold text-lg">{property.category}</p>
                  </div>
                </div>

                <div className="mt-8">
                  <h2 className="text-2xl font-bold text-theme-text mb-4">About This Property</h2>
                  <p className="text-slate-500 leading-7 whitespace-pre-line">
                    {showFullDescription ? property.description : truncate(property.description, 300)}
                  </p>
                  {property.description && property.description.length > 300 && (
                    <button
                      onClick={() => setShowFullDescription(!showFullDescription)}
                      className="text-primary-500 hover:underline mt-2 text-sm"
                    >
                      {showFullDescription ? 'Show Less' : 'Read More'}
                    </button>
                  )}
                </div>

                {/* Amenities Section */}
                {property.amenities?.length > 0 && (
                  <div className="mt-8 border-t border-theme-border pt-8">
                    <h2 className="text-xl font-bold text-theme-text mb-4">Key Amenities</h2>
                    <div className="flex flex-wrap gap-3">
                      {property.amenities.map((amenity) => (
                        <span
                          key={amenity}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100/60 border border-slate-200 text-theme-text text-sm"
                        >
                          <CheckCircle2 className="w-4 h-4 text-primary-500" />
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Map Section */}
                {property.lat && property.lng && (
                  <div className="mt-8 border-t border-theme-border pt-8">
                    <h2 className="text-xl font-bold text-theme-text mb-4">Location on Map</h2>
                    <div className="h-80 rounded-2xl overflow-hidden">
                      <MapContainer
                        center={[property.lat, property.lng]}
                        zoom={15}
                        scrollWheelZoom={false}
                        style={{ height: '100%', width: '100%' }}
                        ref={mapRef}
                      >
                        <TileLayer
                          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                        <Marker position={[property.lat, property.lng]} icon={customMarkerIcon}>
                          <Popup>{property.address || property.location}</Popup>
                        </Marker>
                      </MapContainer>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Agent Sidebar */}
            <aside className="space-y-6">
              <div className="glass-card p-8 rounded-[2rem]">
                <h2 className="text-2xl font-bold text-theme-text mb-6">Contact Agent</h2>

                {agent ? (
                  <div className="space-y-6">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-2xl bg-primary-600/20 flex items-center justify-center text-primary-600 text-xl font-bold">
                        {agent.name?.charAt(0).toUpperCase() || 'A'}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-bold text-theme-text">{agent.name}</h3>
                          {agent.role === 'AGENT' && (
                            <ShieldCheck className="w-4 h-4 text-primary-500" />
                          )}
                        </div>
                        <p className="text-slate-500 text-sm">{agent.role === 'AGENT' ? 'Verified Agent' : 'Member'}</p>
                      </div>
                    </div>

                    <div className="space-y-3 pt-4 border-t border-slate-200">
                      {agent.phone && (
                        <div className="flex items-center gap-3 text-theme-text">
                          <Phone className="w-4 h-4 text-primary-500" />
                          <span className="text-sm">{formatPhone(agent.phone)}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-3 text-theme-text">
                        <Mail className="w-4 h-4 text-primary-500" />
                        <span className="text-sm">{agent.email}</span>
                      </div>
                    </div>

                    <div className="space-y-3 pt-2">
                      <button
                        onClick={() => navigate('/chat', { state: { recipientId: agent.id, name: agent.name } })}
                        className="btn-primary w-full"
                      >
                        <MessageCircle className="w-4 h-4" />
                        Message Agent
                      </button>
                      {agent.phone && (
                        <a
                          href={`tel:${agent.phone}`}
                          className="btn-secondary w-full"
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
<MessageCircle className="w-4 h-4 text-emerald-600" />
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

              {/* Enquiry Form */}
              <div className="glass-card p-8 rounded-[2rem]">
                <h2 className="text-xl font-bold text-theme-text mb-4">Send Enquiry</h2>
                <textarea
                  rows={4}
                  placeholder="I'm interested in this property..."
                  className="input-field resize-none mb-4"
                  value={enquiryMsg}
                  onChange={(e) => setEnquiryMsg(e.target.value)}
                />
                <button
                  onClick={async () => {
                    if (!enquiryMsg.trim() || enquiryStatus === 'sending') return;
                    if (!isAuthenticated) {
                      navigate('/auth', { state: { from: { pathname: `/property/${id}` } } });
                      return;
                    }
                    setEnquiryStatus('sending');
                    try {
                      await postJson('/contact-requests', { propertyId: id, message: enquiryMsg }, token);
                      setEnquiryMsg('');
                      setEnquiryStatus('success');
                      setTimeout(() => setEnquiryStatus('idle'), 4000);
                    } catch (err) {
                      console.error('Enquiry failed:', err);
                      setEnquiryStatus('error');
                      setTimeout(() => setEnquiryStatus('idle'), 4000);
                    }
                  }}
                  className="btn-primary w-full"
                  disabled={enquiryStatus === 'sending'}
                >
                  {enquiryStatus === 'sending' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : enquiryStatus === 'success' ? (
                    <CheckCircle className="w-4 h-4" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  {enquiryStatus === 'sending' ? 'Sending...' : enquiryStatus === 'success' ? 'Sent!' : enquiryStatus === 'error' ? 'Failed - Try Again' : 'Send Enquiry'}
                </button>
              </div>

              {/* Safety Tips */}
              <div className="glass-card p-6 rounded-[2rem]">
                <h3 className="text-lg font-bold text-theme-text mb-3 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-primary-500" />
                  Safety Tips
                </h3>
                <ul className="space-y-2 text-sm text-slate-500">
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

        {/* Similar Properties Section */}
        {similarProperties.length > 0 && (
          <section className="mt-16 max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-6">
              <div>
                <span className="text-[#d4af37] font-bold uppercase tracking-widest text-sm">More Options</span>
                <h2 className="text-3xl font-bold text-theme-text mt-2">Similar Properties in {property.city}</h2>
              </div>
              <button onClick={() => navigate(`/search?city=${property.city}`)} className="btn-secondary">
                View All
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {loadingSimilar ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[...Array(3)].map((_, i) => (
                  <PropertyDetailsSkeleton key={i} />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {similarProperties.map((prop) => (
                  <PropertyCard key={prop.id} property={prop} />
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      {/* Sticky Mobile CTA */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-theme-nav border-t border-theme-border p-4 z-50 shadow-lg">
        <div className="flex gap-3">
          <button
            onClick={() => navigate('/chat', { state: { recipientId: agent?.id, name: agent?.name } })}
            className="btn-primary flex-1"
          >
            <MessageSquareText className="w-4 h-4" /> Message
          </button>
          {agent?.phone && (
            <a
              href={getWhatsAppLink(agent.phone, `Hi ${agent.name}, I am interested in your property "${property.title}" on Realuxia Gold.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary flex-1 border-emerald-500/30 hover:bg-emerald-500/10 hover:border-emerald-500/40"
            >
              <MessageCircle className="w-4 h-4 text-emerald-600" /> WhatsApp
            </a>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default PropertyDetails;
