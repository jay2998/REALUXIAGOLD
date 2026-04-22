import React from 'react';
import { Link } from 'react-router-dom';
import { Bed, Bath, Square, MapPin, Heart } from 'lucide-react';
import { motion } from 'framer-motion';

const PropertyCard = ({ property }) => {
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
            src={property.image || property.images?.[0] || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80'} 
            alt={property.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        </Link>
        <div className="absolute top-4 right-4 flex flex-col gap-2">
          <button className="w-10 h-10 rounded-full bg-black/30 backdrop-blur-md flex items-center justify-center text-white hover:bg-primary-600 transition-colors">
            <Heart className="w-5 h-5" />
          </button>
        </div>
        <div className="absolute bottom-4 left-4">
          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
            property.type === 'sale' ? 'bg-primary-600 text-white' : 'bg-accent-gold text-black'
          }`}>
            For {property.type === 'sale' ? 'Sale' : 'Rent'}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <div className="flex justify-between items-start mb-2">
          <Link to={`/property/${property.id}`}>
            <h3 className="text-xl font-bold text-white group-hover:text-primary-400 transition-colors truncate">
              {property.title}
            </h3>
          </Link>
          <p className="text-primary-400 font-bold text-lg">
            Rs. {property.price}
          </p>
        </div>

        <div className="flex items-center gap-1 text-slate-400 text-sm mb-4">
          <MapPin className="w-4 h-4 text-primary-500" />
          <span>{property.location}, {property.city}</span>
        </div>

        <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-800">
          <div className="flex items-center gap-2 text-slate-300">
            <Bed className="w-4 h-4 text-primary-500" />
            <span className="text-sm font-medium">{property.beds}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-300">
            <Bath className="w-4 h-4 text-primary-500" />
            <span className="text-sm font-medium">{property.baths}</span>
          </div>
          <div className="flex items-center gap-4 text-slate-300">
            <Square className="w-4 h-4 text-primary-500" />
            <span className="text-sm font-medium whitespace-nowrap">{property.size}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default PropertyCard;
