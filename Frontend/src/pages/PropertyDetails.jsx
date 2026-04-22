import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Bath, Bed, Building2, MapPin, Phone, Square } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { getJson } from '../lib/api';

const PropertyDetails = () => {
  const { id } = useParams();
  const [property, setProperty] = useState(null);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      try {
        const response = await getJson(`/properties/${id}`);
        if (!ignore) {
          setProperty(response);
        }
      } catch {
        if (!ignore) {
          setProperty(null);
        }
      }
    };

    load();

    return () => {
      ignore = true;
    };
  }, [id]);

  const fallbackProperty = {
    title: 'Property not found',
    price: 'N/A',
    location: 'Unknown',
    city: '',
    beds: 0,
    baths: 0,
    size: '',
    type: 'sale',
    category: '',
    description: 'This property is not available yet.',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80',
  };

  const activeProperty = property || fallbackProperty;

  return (
    <div className="min-h-screen bg-[#030712]">
      <Navbar />

      <main className="pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_0.9fr] gap-10">
            <section className="space-y-6">
              <img
                src={activeProperty.image || activeProperty.images?.[0] || fallbackProperty.image}
                alt={activeProperty.title}
                className="w-full h-[420px] object-cover rounded-[2rem]"
              />

              <div className="glass-card p-8 rounded-[2rem]">
                <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
                  <div>
                    <p className="text-primary-400 font-semibold uppercase tracking-[0.2em] text-sm">
                      For {activeProperty.type}
                    </p>
                    <h1 className="text-4xl font-bold text-white mt-2">{activeProperty.title}</h1>
                    <div className="flex items-center gap-2 text-slate-400 mt-3">
                      <MapPin className="w-4 h-4 text-primary-500" />
                      <span>
                        {activeProperty.location}, {activeProperty.city}
                      </span>
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-primary-400">Rs. {activeProperty.price}</div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="glass-card p-4 rounded-2xl">
                    <Bed className="w-5 h-5 text-primary-500 mb-2" />
                    <p className="text-slate-400 text-sm">Bedrooms</p>
                    <p className="text-white font-semibold">{activeProperty.beds}</p>
                  </div>
                  <div className="glass-card p-4 rounded-2xl">
                    <Bath className="w-5 h-5 text-primary-500 mb-2" />
                    <p className="text-slate-400 text-sm">Bathrooms</p>
                    <p className="text-white font-semibold">{activeProperty.baths}</p>
                  </div>
                  <div className="glass-card p-4 rounded-2xl">
                    <Square className="w-5 h-5 text-primary-500 mb-2" />
                    <p className="text-slate-400 text-sm">Area</p>
                    <p className="text-white font-semibold">{activeProperty.size}</p>
                  </div>
                  <div className="glass-card p-4 rounded-2xl">
                    <Building2 className="w-5 h-5 text-primary-500 mb-2" />
                    <p className="text-slate-400 text-sm">Category</p>
                    <p className="text-white font-semibold">{activeProperty.category}</p>
                  </div>
                </div>

                <div className="mt-8">
                  <h2 className="text-2xl font-bold text-white mb-4">About This Property</h2>
                  <p className="text-slate-400 leading-7">{activeProperty.description}</p>
                </div>
              </div>
            </section>

            <aside className="glass-card p-8 rounded-[2rem] h-fit">
              <h2 className="text-2xl font-bold text-white mb-4">Contact Agent</h2>
              <p className="text-slate-400 mb-8">
                This page now loads live property data from the backend when available.
              </p>
              <button className="btn-primary w-full mb-4">
                <Phone className="w-4 h-4" />
                Call Agent
              </button>
              <Link to="/support" className="btn-secondary w-full">
                Ask a Question
              </Link>
            </aside>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default PropertyDetails;
