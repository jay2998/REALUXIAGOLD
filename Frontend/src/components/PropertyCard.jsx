import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bed, Bath, Square, MapPin, Heart, ImageOff, Crown } from 'lucide-react';
import { formatPrice } from '../lib/utils';
import { postJson } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { parseArea, formatArea, getStoredAreaUnit, AREA_UNITS } from '../lib/area';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80';

const PropertyCard = ({ property, horizontal = false, showSavedButton = true }) => {
  const [imgError, setImgError] = useState(false);
  const [liked, setLiked] = useState(false);
  const [areaUnit, setAreaUnit] = useState(getStoredAreaUnit);
  const { isAuthenticated, token } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const handleStorage = () => setAreaUnit(getStoredAreaUnit());
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const imageUrl = !imgError
    ? (property.image || property.images?.[0]?.url || FALLBACK_IMAGE)
    : FALLBACK_IMAGE;

  const priceDisplay = formatPrice(property.price);

  const parsedArea = parseArea(property.size);
  const areaDisplay = formatArea(parsedArea, areaUnit);

  const cardContent = (
    <>
      <div className="relative h-52 bg-slate-100 overflow-hidden">
        <img
          src={imageUrl}
          alt={property.title}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {showSavedButton && (
          <button
            onClick={async (e) => {
              e.preventDefault();
              if (!isAuthenticated) { navigate('/auth', { state: { from: { pathname: window.location.pathname } } }); return; }
              try {
                await postJson(`/properties/${property.id}/save`, {}, token);
                setLiked(!liked);
              } catch (err) {
                console.error('Failed to save property:', err);
              }
            }}
            className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center shadow-lg transition-all duration-200 hover:scale-110 ${
              liked ? 'bg-rose-500 text-white' : 'bg-white/90 text-slate-600 hover:bg-white'
            }`}
          >
            <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
          </button>
        )}

        {/* Labels */}
        <div className="absolute bottom-3 left-3 flex gap-2">
          <span className={`px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wider shadow-sm ${
            property.type === 'sale' ? 'bg-accent-gold text-primary-500' : 'bg-accent-teal text-white'
          }`}>
            {property.type === 'sale' ? 'For Sale' : 'For Rent'}
          </span>
          {property.isFeatured && (
            <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wider shadow-sm bg-amber-500 text-white flex items-center gap-1">
              <Crown className="w-3 h-3" /> Featured
            </span>
          )}
        </div>

        {imgError && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-200">
            <ImageOff className="w-8 h-8 text-slate-400" />
          </div>
        )}
      </div>

      <div className="p-4 md:p-5">
        <div className="flex items-start justify-between mb-2">
          <p className="text-xl font-extrabold text-accent-gold-dark">{priceDisplay}</p>
          {property.category && (
            <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-1 rounded-lg bg-slate-100 text-slate-500">
              {property.category}
            </span>
          )}
        </div>
        <h3 className="text-sm font-semibold text-slate-800 leading-snug mb-2 line-clamp-2 group-hover:text-accent-gold transition-colors">
          {property.title}
        </h3>
        <div className="flex items-center gap-1.5 text-slate-400 text-xs mb-4">
          <MapPin className="w-3 h-3 shrink-0" />
          <span className="truncate">{property.location}, {property.city}</span>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <div className="flex items-center gap-3 text-xs text-slate-500">
            {property.beds > 0 && (
              <span className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1.5 rounded-lg" title="Bedrooms">
                <Bed className="w-3.5 h-3.5 text-slate-500" /><span className="font-medium">{property.beds}</span>
              </span>
            )}
            {property.baths > 0 && (
              <span className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1.5 rounded-lg" title="Bathrooms">
                <Bath className="w-3.5 h-3.5 text-slate-500" /><span className="font-medium">{property.baths}</span>
              </span>
            )}
            <span className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1.5 rounded-lg" title="Size">
              <Square className="w-3.5 h-3.5 text-slate-500" /><span className="font-medium">{areaDisplay}</span>
            </span>
          </div>
        </div>
      </div>
    </>
  );

  if (horizontal) {
    return (
      <Link to={`/property/${property.id}`} className="group card flex flex-col md:flex-row hover:shadow-xl transition-all duration-300">
        <div className="relative w-full md:w-72 h-52 md:h-auto shrink-0 overflow-hidden bg-slate-100">
          <img src={imageUrl} alt={property.title} onError={() => setImgError(true)} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/20 via-transparent to-transparent" />
          <span className={`absolute top-3 left-3 px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase shadow-sm ${
            property.type === 'sale' ? 'bg-accent-gold text-primary-500' : 'bg-accent-teal text-white'
          }`}>
            {property.type === 'sale' ? 'SALE' : 'RENT'}
          </span>
        </div>
        <div className="p-5 flex-1 flex flex-col justify-between">
          <div>
            <p className="text-xl font-extrabold text-accent-gold-dark mb-1">{priceDisplay}</p>
            <h3 className="text-base font-semibold text-slate-800 mb-2 group-hover:text-accent-gold transition-colors">{property.title}</h3>
            <div className="flex items-center gap-1.5 text-slate-400 text-sm mb-3">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>{property.location}, {property.city}</span>
            </div>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            <div className="flex items-center gap-4 text-sm text-slate-500">
              <span className="flex items-center gap-1.5" title="Bedrooms"><Bed className="w-3.5 h-3.5 text-slate-500" /> <span className="font-medium">{property.beds || 0}</span></span>
              <span className="flex items-center gap-1.5" title="Bathrooms"><Bath className="w-3.5 h-3.5 text-slate-500" /> <span className="font-medium">{property.baths || 0}</span></span>
              <span className="flex items-center gap-1.5" title="Size"><Square className="w-3.5 h-3.5 text-slate-500" /> <span className="font-medium">{areaDisplay}</span></span>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link to={`/property/${property.id}`} className="group card block hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      {cardContent}
    </Link>
  );
};

export default PropertyCard;
