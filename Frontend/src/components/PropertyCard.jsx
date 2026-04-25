import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bed, Bath, Square, MapPin, Heart, ImageOff } from 'lucide-react';
import { motion } from 'framer-motion';
import { formatPrice, truncate } from '../lib/utils';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80';

const PropertyCard = ({ property, horizontal = false }) => {
  const [imgError, setImgError] = useState(false);
  const [liked, setLiked] = useState(false);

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
        <div className="p-6 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-2">
              <Link to={`/property/${property.id}`}>
                <h3 className="text-xl font-bold text-white group-hover:text-primary-400 transition-colors">
                  {property.title}
                </h3>
              </Link>
              <p className="text-primary-400 font-bold text-lg whitespace-nowrap ml-4">{priceDisplay}</p>
            </div>
            <div className="flex items-center gap-1 text-slate-400 text-sm mb-3">
              <MapPin className="w-4 h-4 text-primary-500" />
              <span>{property.location}, {property.city}</span>
            </div>
            {property.address && (
              <p className="text-slate-500 text-sm mb-3">{truncate(property.address, 60)}</p>
            )}
            {property.amenities && property.amenities.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {property.amenities.slice(0, 3).map((a) => (
                  <span key={a} className="text-xs bg-slate-800 text-slate-400 px-2 py-1 rounded-lg">{a}</span>
                ))}
                {property.amenities.length > 3 && (
                  <span className="text-xs text-slate-600 px-2 py-1">+{property.amenities.length - 3}</span>
                )}
              </div>
            )}
          </div>
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-800">
            <div className="flex items-center gap-2 text-slate-300">
              <Bed className="w-4 h-4 text-primary-500" />
              <span className="text-sm font-medium">{property.beds || 0} Beds</span>
            </div>
            <div className="flex items-center gap-2 text-slate-300">
              <Bath className="w-4 h-4 text-primary-500" />
              <span className="text-sm font-medium">{property.baths || 0} Baths</span>
            </div>
            <div className="flex items-center gap-2 text-slate-300">
              <Square className="w-4 h-4 text-primary-500" />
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
      <div className="relative h-64 overflow-hidden">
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
            onClick={() => setLiked(!liked)}
            className={`w-10 h-10 rounded-full backdrop-blur-md flex items-center justify-center transition-colors ${
              liked ? 'bg-rose-500 text-white' : 'bg-black/30 text-white hover:bg-primary-600'
            }`}
          >
            <Heart className={`w-5 h-5 ${liked ? 'fill-current' : ''}`} />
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
          <div className="absolute inset-0 flex items-center justify-center bg-slate-800">
            <ImageOff className="w-10 h-10 text-slate-600" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-6">
        <div className="flex justify-between items-start mb-2">
          <Link to={`/property/${property.id}`}>
            <h3 className="text-xl font-bold text-white group-hover:text-primary-400 transition-colors truncate">
              {property.title}
            </h3>
          </Link>
          <p className="text-primary-400 font-bold text-lg whitespace-nowrap ml-2">
            {priceDisplay}
          </p>
        </div>

        <div className="flex items-center gap-1 text-slate-400 text-sm mb-3">
          <MapPin className="w-4 h-4 text-primary-500" />
          <span>{property.location}, {property.city}</span>
        </div>

        {property.address && (
          <p className="text-slate-500 text-sm mb-3 truncate">{property.address}</p>
        )}

        {property.amenities && property.amenities.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {property.amenities.slice(0, 3).map((a) => (
              <span key={a} className="text-xs bg-slate-800/60 text-slate-400 px-2.5 py-1 rounded-lg border border-slate-800">{a}</span>
            ))}
            {property.amenities.length > 3 && (
              <span className="text-xs text-slate-600 px-2 py-1">+{property.amenities.length - 3} more</span>
            )}
          </div>
        )}

        <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-800">
          <div className="flex items-center gap-2 text-slate-300">
            <Bed className="w-4 h-4 text-primary-500" />
            <span className="text-sm font-medium">{property.beds || 0}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-300">
            <Bath className="w-4 h-4 text-primary-500" />
            <span className="text-sm font-medium">{property.baths || 0}</span>
          </div>
          <div className="flex items-center gap-4 text-slate-300">
            <Square className="w-4 h-4 text-primary-500" />
            <span className="text-sm font-medium whitespace-nowrap">{property.size || '-'}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default PropertyCard;

