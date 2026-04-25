import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import PropertyCard from '../components/PropertyCard';
import { ProfileSkeleton, PropertyCardSkeleton } from '../components/LoadingSkeleton';
import {
  User, Mail, Phone, MapPin, Settings, Heart, Home as HomeIcon,
  LogOut, Camera, ShieldCheck, PlusCircle, Trash2, AlertTriangle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { getJson, deleteJson } from '../lib/api';

const Profile = () => {
  const [activeTab, setActiveTab] = useState('listings');
  const [myListings, setMyListings] = useState([]);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [loadingListings, setLoadingListings] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const { user, token, signOut, updateUser } = useAuth();
  const navigate = useNavigate();
  const userType = user?.role || 'tenant';

  const mockUser = {
    name: user?.name || 'Realuxia Member',
    email: user?.email || 'member@realuxia.test',
    phone: user?.phone || 'Not added yet',
    city: user?.city || 'Pakistan',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80',
    joined: user?.isDemo ? 'Demo Access' : 'New Member',
    verified: user?.role === 'agent',
  };

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      setLoadingProfile(true);
      setLoadingListings(true);

      try {
        const profile = await getJson('/auth/me', token);
        if (!ignore && profile?.user) {
          updateUser(profile.user);
        }
      } catch {
        // Keep existing auth state if refresh fails.
      } finally {
        if (!ignore) setLoadingProfile(false);
      }

      try {
        const listings = await getJson('/properties/mine', token);
        if (!ignore) {
          setMyListings(Array.isArray(listings) ? listings : []);
        }
      } catch {
        if (!ignore) {
          setMyListings([]);
        }
      } finally {
        if (!ignore) setLoadingListings(false);
      }
    };

    if (token) {
      load();
    } else {
      setLoadingProfile(false);
      setLoadingListings(false);
    }

    return () => {
      ignore = true;
    };
  }, [token, updateUser]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this listing? This action cannot be undone.')) {
      setDeleteId(null);
      return;
    }
    try {
      await deleteJson(`/properties/${id}`, token);
      setMyListings((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      alert(err.message || 'Failed to delete listing');
    } finally {
      setDeleteId(null);
    }
  };

  if (loadingProfile) {
    return (
      <div className="min-h-screen bg-[#030712]">
        <Navbar />
        <ProfileSkeleton />
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#030712]">
      <Navbar />

      <main className="pt-32 pb-20 max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Sidebar Info */}
          <aside className="lg:w-80 shrink-0">
            <div className="glass-card p-8 rounded-3xl sticky top-32">
              <div className="relative w-32 h-32 mx-auto mb-6">
                <img
                  src={mockUser.avatar}
                  alt=""
                  className="w-full h-full rounded-2xl object-cover ring-4 ring-primary-500/20"
                />
                <button className="absolute -bottom-2 -right-2 w-10 h-10 rounded-xl bg-primary-600 text-white flex items-center justify-center border-4 border-[#030712] hover:bg-primary-500 transition-all">
                  <Camera size={18} />
                </button>
              </div>

              <div className="text-center mb-8">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <h2 className="text-2xl font-bold text-white">{mockUser.name}</h2>
                  {mockUser.verified && <ShieldCheck className="w-5 h-5 text-primary-500" />}
                </div>
                <p className="text-primary-500 font-semibold text-sm uppercase tracking-widest">{userType}</p>
                <p className="text-slate-500 text-sm mt-1">Member since {mockUser.joined}</p>
              </div>

              <div className="space-y-4 pt-8 border-t border-slate-800">
                <div className="flex items-center gap-3 text-slate-300">
                  <Mail className="w-5 h-5 text-primary-500 shrink-0" />
                  <span className="text-sm truncate">{mockUser.email}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-300">
                  <Phone className="w-5 h-5 text-primary-500 shrink-0" />
                  <span className="text-sm">{mockUser.phone}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-300">
                  <MapPin className="w-5 h-5 text-primary-500 shrink-0" />
                  <span className="text-sm">{mockUser.city}, Pakistan</span>
                </div>
              </div>

              <div className="mt-12 space-y-2">
                <button className="btn-secondary w-full justify-start gap-3">
                  <Settings size={18} />
                  Edit Profile
                </button>
                <button
                  type="button"
                  onClick={signOut}
                  className="btn-secondary w-full justify-start gap-3 text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/20"
                >
                  <LogOut size={18} />
                  Sign Out
                </button>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1">
            <div className="flex gap-8 mb-8 border-b border-slate-800">
              <button
                onClick={() => setActiveTab('listings')}
                className={`pb-4 px-2 font-bold text-lg transition-all relative ${activeTab === 'listings' ? 'text-primary-400' : 'text-slate-500 hover:text-slate-300'}`}
              >
                {userType === 'agent' ? 'My Listings' : 'Recent Views'}
                {activeTab === 'listings' && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-1 bg-primary-500 rounded-full" />}
              </button>
              <button
                onClick={() => setActiveTab('favorites')}
                className={`pb-4 px-2 font-bold text-lg transition-all relative ${activeTab === 'favorites' ? 'text-primary-400' : 'text-slate-500 hover:text-slate-300'}`}
              >
                Saved Properties
                {activeTab === 'favorites' && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-1 bg-primary-500 rounded-full" />}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <AnimatePresence mode="wait">
                {activeTab === 'listings' && (
                  <motion.div
                    key="listings"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="contents"
                  >
                    {loadingListings ? (
                      <>
                        {[...Array(4)].map((_, i) => (
                          <PropertyCardSkeleton key={i} />
                        ))}
                      </>
                    ) : myListings.length > 0 ? (
                      myListings.map((p) => (
                        <div key={p.id} className="relative group">
                          <PropertyCard property={p} />
                          <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => setDeleteId(p.id)}
                              className="w-9 h-9 rounded-full bg-rose-500/90 text-white flex items-center justify-center hover:bg-rose-600 transition-colors shadow-lg"
                              title="Delete listing"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                          {/* Delete confirmation overlay */}
                          <AnimatePresence>
                            {deleteId === p.id && (
                              <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="absolute inset-0 z-20 bg-[#030712]/90 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center p-6"
                              >
                                <AlertTriangle className="w-10 h-10 text-rose-400 mb-3" />
                                <p className="text-white font-bold mb-1">Delete Listing?</p>
                                <p className="text-slate-400 text-sm text-center mb-4">This action cannot be undone.</p>
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => setDeleteId(null)}
                                    className="btn-secondary px-4 py-2 text-sm"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    onClick={() => handleDelete(p.id)}
                                    className="btn-primary bg-rose-600 hover:bg-rose-500 px-4 py-2 text-sm"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      ))
                    ) : (
                      <div className="col-span-2 py-20 text-center">
                        <div className="w-20 h-20 bg-slate-900/50 rounded-3xl flex items-center justify-center mx-auto mb-6">
                          <HomeIcon className="w-10 h-10 text-slate-700" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">
                          {userType === 'agent' ? 'No Listings Yet' : 'No Recent Views'}
                        </h3>
                        <p className="text-slate-500 mb-8 max-w-md mx-auto">
                          {userType === 'agent'
                            ? "You haven't posted any properties yet. Start listing your first property today!"
                            : "Properties you view will appear here. Start browsing to find your dream home!"}
                        </p>
                        {userType === 'agent' ? (
                          <button onClick={() => navigate('/post-property')} className="btn-primary">
                            <PlusCircle className="w-4 h-4" />
                            Post Your First Property
                          </button>
                        ) : (
                          <button onClick={() => navigate('/search')} className="btn-primary">
                            Browse Properties
                          </button>
                        )}
                      </div>
                    )}
                  </motion.div>
                )}

                {activeTab === 'favorites' && (
                  <motion.div
                    key="favorites"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="col-span-2 py-20 text-center"
                  >
                    <div className="w-20 h-20 bg-slate-900/50 rounded-3xl flex items-center justify-center mx-auto mb-6">
                      <Heart className="w-10 h-10 text-slate-700" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">No Saved Properties</h3>
                    <p className="text-slate-500 mb-8 max-w-md mx-auto">
                      You haven't saved any properties yet. Click the heart icon on any listing to save it here.
                    </p>
                    <button onClick={() => navigate('/search')} className="btn-primary">
                      Browse Properties
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Profile;

