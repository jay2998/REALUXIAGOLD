import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bed, Bath, Square, MapPin, Heart, ImageOff, ShieldCheck } from 'lucide-react';
import { formatPrice } from '../lib/utils';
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

  const cardContent = (
    <>
      <div className="relative h-48 bg-slate-100 overflow-hidden">
        <Link to={`/property/${property.id}`}>
          <img
            src={imageUrl}
            alt={property.title}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
          />
        </Link>
        <button
          onClick={async (e) => {
            e.preventDefault();
            if (!isAuthenticated) { navigate('/auth', { state: { from: { pathname: window.location.pathname } } }); return; }
            try {
              await postJson(`/properties/${property.id}/save`, {}, token);
              setLiked(!liked);
            } catch {}
          }}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center shadow transition-colors ${
            liked ? 'bg-rose-500 text-white' : 'bg-white/90 text-slate-600 hover:bg-white'
          }`}
        >
          <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
        </button>
        <div className="absolute bottom-3 left-3 flex gap-2">
          <span className={`px-2.5 py-0.5 rounded text-xs font-bold uppercase tracking-wide ${
            property.type === 'sale' ? 'bg-primary-500 text-white' : 'bg-accent-teal text-primary-500'
          }`}>
            For {property.type === 'sale' ? 'Sale' : 'Rent'}
          </span>
          {property.isVerified && (
            <span className="px-2.5 py-0.5 rounded text-xs font-bold uppercase tracking-wide bg-emerald-500 text-white flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> Verified
            </span>
          )}
        </div>
        {imgError && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-200">
            <ImageOff className="w-8 h-8 text-slate-400" />
          </div>
        )}
      </div>

      <div className="p-4">
        <p className="text-xl font-bold text-primary-500 mb-1">{priceDisplay}</p>
        <h3 className="text-sm font-semibold text-slate-800 leading-snug mb-2">
          <Link to={`/property/${property.id}`} className="hover:text-accent-teal transition-colors">
            {property.title}
          </Link>
        </h3>
        <div className="flex items-center gap-1 text-slate-500 text-xs mb-3">
          <MapPin className="w-3 h-3 shrink-0" />
          <span className="truncate">{property.location}, {property.city}</span>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className="flex items-center gap-1"><Bed className="w-3.5 h-3.5" />{property.beds || 0}</span>
            <span className="flex items-center gap-1"><Bath className="w-3.5 h-3.5" />{property.baths || 0}</span>
            <span className="flex items-center gap-1"><Square className="w-3.5 h-3.5" />{property.size || '-'}</span>
          </div>
          <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded ${
            property.type === 'sale' ? 'text-primary-500 bg-primary-50' : 'text-amber-600 bg-amber-50'
          }`}>
            {property.category}
          </span>
        </div>
      </div>
    </>
  );

  if (horizontal) {
    return (
      <Link to={`/property/${property.id}`} className="card flex flex-col md:flex-row hover:shadow-lg transition-shadow">
        <div className="relative w-full md:w-72 h-52 md:h-auto shrink-0 overflow-hidden bg-slate-100">
          <img src={imageUrl} alt={property.title} onError={() => setImgError(true)} className="w-full h-full object-cover" />
          <span className={`absolute top-3 left-3 px-2.5 py-0.5 rounded text-xs font-bold uppercase ${
            property.type === 'sale' ? 'bg-primary-500 text-white' : 'bg-accent-teal text-primary-500'
          }`}>
            {property.type === 'sale' ? 'SALE' : 'RENT'}
          </span>
        </div>
        <div className="p-5 flex-1 flex flex-col justify-between">
          <div>
            <p className="text-lg font-bold text-primary-500 mb-1">{priceDisplay}</p>
            <h3 className="text-base font-semibold text-slate-800 mb-2">{property.title}</h3>
            <div className="flex items-center gap-1 text-slate-500 text-sm mb-3">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>{property.location}, {property.city}</span>
            </div>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            <div className="flex items-center gap-4 text-sm text-slate-500">
              <span>{property.beds || 0} Beds</span>
              <span>{property.baths || 0} Baths</span>
              <span>{property.size || '-'}</span>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link to={`/property/${property.id}`} className="card block hover:shadow-lg transition-shadow">
      {cardContent}
    </Link>
  );
};

export default PropertyCard;
