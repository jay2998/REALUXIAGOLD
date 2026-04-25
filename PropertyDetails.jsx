import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom'; // Assuming react-router-dom for routing
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { MapPin, DollarSign, Home, Tag, LayoutGrid, Bed, Bath, Square, Phone, Mail, MessageCircle } from 'lucide-react';
import { resolveImageUrl } from '../lib/resolveImageUrl'; // Import the new utility
import apiClient from '../../../apiClient'; // Assuming apiClient is in the root

const PropertyDetails = () => {
  const { id } = useParams(); // Get property ID from URL
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        setLoading(true);
        const response = await apiClient.get(`/properties/${id}`);
        if (response.status === 200) {
          setProperty(response.data);
        } else {
          setError('Property not found.');
        }
      } catch (err) {
        console.error('Failed to fetch property:', err);
        setError('Failed to load property details. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030712] text-white flex items-center justify-center">
        <p>Loading property details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#030712] text-white flex items-center justify-center">
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-[#030712] text-white flex items-center justify-center">
        <p>No property data available.</p>
      </div>
    );
  }

  const nextMedia = () => {
    setCurrentMediaIndex((prevIndex) => (prevIndex + 1) % property.media.length);
  };

  const prevMedia = () => {
    setCurrentMediaIndex((prevIndex) => (prevIndex - 1 + property.media.length) % property.media.length);
  };

  const formatPrice = (p) => {
    const numPrice = parseFloat(p);
    if (numPrice >= 10000000) return `${(numPrice / 10000000).toFixed(1)} Crore`;
    if (numPrice >= 100000) return `${(numPrice / 100000).toFixed(1)} Lakh`;
    return p;
  };

  return (
    <div className="min-h-screen bg-[#030712] text-white font-sans">
      <Navbar />
      <main className="pt-28 pb-20 max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
        <div className="glass-card p-6 rounded-3xl shadow-lg">
          {/* Media Gallery */}
          <div className="relative w-full h-96 bg-slate-800 rounded-2xl overflow-hidden mb-6">
            {property.media && property.media.length > 0 ? (
              <>
                {property.media[currentMediaIndex].type.startsWith('image') ? (
                  <img 
                    src={resolveImageUrl(property.media[currentMediaIndex].url)}
                    alt={property.propertyName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <video
                    src={property.media[currentMediaIndex].url}
                    controls
                    className="w-full h-full object-cover"
                  />
                )}
                {property.media.length > 1 && (
                  <>
                    <button onClick={prevMedia} className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 p-2 rounded-full text-white hover:bg-black/70">‹</button>
                    <button onClick={nextMedia} className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 p-2 rounded-full text-white hover:bg-black/70">›</button>
                  </>
                )}
              </>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-500">No media available</div>
            )}
          </div>

          {/* Property Info */}
          <h1 className="text-4xl font-extrabold text-primary-500 mb-2">{property.propertyName}</h1>
          <p className="text-2xl font-semibold text-white mb-4 flex items-center gap-2">
            <DollarSign size={24} /> PKR {formatPrice(property.price)}
          </p>
          <p className="text-slate-400 mb-6 flex items-center gap-2">
            <MapPin size={20} /> {property.address}, {property.city}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            <div className="flex items-center gap-2 text-slate-300">
              <Home size={20} className="text-primary-400" />
              Category: <span className="font-medium">{property.category}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-300">
              <Tag size={20} className="text-primary-400" />
              Purpose: <span className="font-medium">{property.purpose === 'sale' ? 'For Sale' : 'For Rent'}</span>
            </div>
            {/* Add more property specific details like beds, baths, area if available in property object */}
          </div>

          <h2 className="text-2xl font-bold text-white mb-3">Description</h2>
          <p className="text-slate-300 leading-relaxed mb-6">{property.description}</p>

          {property.amenities && property.amenities.length > 0 && (
            <>
              <h2 className="text-2xl font-bold text-white mb-3">Amenities</h2>
              <div className="flex flex-wrap gap-3 mb-6">
                {property.amenities.map((amenity, index) => (
                  <span key={index} className="bg-primary-600/20 text-primary-300 px-3 py-1 rounded-full text-sm">
                    {amenity}
                  </span>
                ))}
              </div>
            </>
          )}

          {/* Agent Contact Info */}
          <div className="glass-card p-6 rounded-2xl">
            <h2 className="text-2xl font-bold text-white mb-4">Contact Agent</h2>
            <p className="text-slate-300 mb-2">Agent Name: <span className="font-medium">John Doe</span></p>
            <p className="text-slate-300 mb-4">Phone: <a href="tel:+923001234567" className="text-primary-400 hover:underline flex items-center gap-1">+92 300 1234567 <Phone size={16} /></a></p>
            <div className="flex gap-4">
              <a href="mailto:agent@realuxia.com" className="btn-secondary flex items-center gap-2">
                <Mail size={20} /> Email Agent
              </a>
              <button className="btn-primary flex items-center gap-2">
                <MessageCircle size={20} /> Chat with Agent
              </button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PropertyDetails;