import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bed, Bath, Square, MapPin, Heart, ImageOff } from 'lucide-react';
import { motion } from 'framer-motion';
import { formatPrice, truncate } from '../lib/utils';
import { postJson } from '../lib/api';
import { useAuth } from '../context/AuthContext';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80';

const PropertyCard = ({ property, horizontal = false }) => {
  const [imgError, setImgError] = useState(false);
  const [liked, setLiked] = useState(false);
  const { isAuthenticated, token } = useAuth();
  const navigate = useNavigate();

  const imageUrl = !imgError
    ? (property.image || property.images?.[0]?.url || FALLBACK_IMAGE)
    : FALLBACK_IMAGE;

  const priceDisplay = formatPrice(property.price);

  if (horizontal) {
    return (
      <motion.div
        layout
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-2xl overflow-hidden group flex flex-col md:flex-row"
      >
        <div className="relative w-full md:w-72 h-52 md:h-auto shrink-0 overflow-hidden">
          <Link to={`/property/${property.id}`}>
            <img
              src={imageUrl}
              alt={property.title}
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
          </Link>
          <div className="absolute top-3 left-3">
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
              property.type === 'sale' ? 'bg-primary-600 text-white' : 'bg-accent-gold text-black'
            }`}>
              For {property.type === 'sale' ? 'Sale' : 'Rent'}
            </span>
          </div>
        </div>
        <div className="p-5 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-3">
              <Link to={`/property/${property.id}`} className="flex-1 min-w-0 mr-3">
                <h3 className="text-lg font-bold text-theme-text group-hover:text-primary-600 transition-colors truncate">
                  {property.title}
                </h3>
              </Link>
              <p className="text-primary-600 font-bold text-base whitespace-nowrap shrink-0">{priceDisplay}</p>
            </div>
            <div className="flex items-center gap-1.5 text-slate-600 text-sm mb-3">
              <MapPin className="w-4 h-4 text-primary-500 shrink-0" />
              <span className="truncate">{property.location}, {property.city}</span>
            </div>
            {property.address && (
              <p className="text-slate-500 text-sm mb-3 truncate">{truncate(property.address, 60)}</p>
            )}
            {property.amenities && property.amenities.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {property.amenities.slice(0, 3).map((a) => (
                  <span key={a} className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-lg border border-slate-200">{a}</span>
                ))}
                {property.amenities.length > 3 && (
                  <span className="text-xs text-slate-400 px-2 py-1">+{property.amenities.length - 3}</span>
                )}
              </div>
            )}
          </div>
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-theme-border">
            <div className="flex items-center gap-2 text-slate-600">
              <Bed className="w-4 h-4 text-primary-500 shrink-0" />
              <span className="text-sm font-medium">{property.beds || 0} Beds</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <Bath className="w-4 h-4 text-primary-500 shrink-0" />
              <span className="text-sm font-medium">{property.baths || 0} Baths</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <Square className="w-4 h-4 text-primary-500 shrink-0" />
              <span className="text-sm font-medium whitespace-nowrap">{property.size || 'N/A'}</span>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="glass-card rounded-2xl overflow-hidden group"
    >
      {/* Image Container */}
      <div className="relative h-56 overflow-hidden">
        <Link to={`/property/${property.id}`}>
          <img
            src={imageUrl}
            alt={property.title}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        </Link>
        <div className="absolute top-4 right-4 flex flex-col gap-2">
          <button
            onClick={async () => {
              if (!isAuthenticated) { navigate('/auth', { state: { from: { pathname: window.location.pathname } } }); return; }
              try {
                await postJson(`/properties/${property.id}/save`, {}, token);
                setLiked(!liked);
              } catch {}
            }}
            className={`w-9 h-9 rounded-full backdrop-blur-md flex items-center justify-center transition-colors ${
              liked ? 'bg-rose-500 text-white' : 'bg-white/70 text-slate-700 hover:bg-white'
            }`}
          >
            <Heart className={`w-[18px] h-[18px] ${liked ? 'fill-current' : ''}`} />
          </button>
        </div>
        <div className="absolute bottom-4 left-4 flex gap-2">
          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
            property.type === 'sale' ? 'bg-primary-600 text-white' : 'bg-accent-gold text-black'
          }`}>
            For {property.type === 'sale' ? 'Sale' : 'Rent'}
          </span>
          {property.isVerified && (
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-600 text-white">
              Verified
            </span>
          )}
        </div>
        {imgError && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-200">
            <ImageOff className="w-10 h-10 text-slate-400" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        <div className="flex justify-between items-start mb-3">
          <Link to={`/property/${property.id}`} className="flex-1 min-w-0 mr-3">
            <h3 className="text-lg font-bold text-theme-text group-hover:text-primary-600 transition-colors truncate">
              {property.title}
            </h3>
          </Link>
          <p className="text-primary-600 font-bold text-base whitespace-nowrap shrink-0">
            {priceDisplay}
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-slate-600 text-sm mb-3">
          <MapPin className="w-4 h-4 text-primary-500 shrink-0" />
          <span className="truncate">{property.location}, {property.city}</span>
        </div>

        {property.address && (
          <p className="text-slate-500 text-sm mb-3 truncate">{property.address}</p>
        )}

        {property.amenities && property.amenities.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {property.amenities.slice(0, 3).map((a) => (
              <span key={a} className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-lg border border-slate-200">{a}</span>
            ))}
            {property.amenities.length > 3 && (
              <span className="text-xs text-slate-400 px-2 py-1">+{property.amenities.length - 3} more</span>
            )}
          </div>
        )}

        <div className="grid grid-cols-3 gap-4 pt-4 border-t border-theme-border">
          <div className="flex items-center gap-2 text-slate-600">
            <Bed className="w-4 h-4 text-primary-500 shrink-0" />
            <span className="text-sm font-medium">{property.beds || 0}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-600">
            <Bath className="w-4 h-4 text-primary-500 shrink-0" />
            <span className="text-sm font-medium">{property.baths || 0}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-600">
            <Square className="w-4 h-4 text-primary-500 shrink-0" />
            <span className="text-sm font-medium whitespace-nowrap">{property.size || '-'}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default PropertyCard;
