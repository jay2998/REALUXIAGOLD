import React, { useEffect, useState } from 'react';

import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import PropertyCard from '../components/PropertyCard';
import { ProfileSkeleton, PropertyCardSkeleton } from '../components/LoadingSkeleton';
import {
  User, Mail, Phone, MapPin, Settings, Heart, Home as HomeIcon,
  LogOut, Camera, ShieldCheck, PlusCircle, Trash2, AlertTriangle,
  Edit, Eye, MessageSquareText, CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { getJson, deleteJson, patchJson } from '../lib/api';
import { useQuery } from '@tanstack/react-query';
import EditProfileModal from '../components/EditProfileModal';
import ConfirmDialog from '../components/ConfirmDialog';

const Profile = () => {
  useEffect(() => { document.title = 'My Profile | REALUXIA GOLD'; }, []);
  const [activeTab, setActiveTab] = useState('listings');
  const [myListings, setMyListings] = useState([]);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [loadingListings, setLoadingListings] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [showDeleteAccountModal, setShowDeleteAccountModal] = useState(false);
  const [showErrorDialog, setShowErrorDialog] = useState({ show: false, message: '' });
  const { user, token, signOut, updateUser } = useAuth();
  const navigate = useNavigate();
  const userType = (user?.role || 'TENANT').toUpperCase();

  const mockUser = {
    name: user?.name || 'Realuxia Member',
    email: user?.email || 'member@realuxia.test',
    phone: user?.phone || 'Not added yet',
    city: user?.city || '',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80',
    joined: 'New Member',
    verified: user?.role?.toUpperCase() === 'AGENT',
    totalListings: 0,
    viewsCount: 0,
    responsesCount: 0,
  };

  const { isLoading: isProfileLoading, data: profileData } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: () => getJson('/auth/me', token),
    enabled: !!token && !!user?.id,
    staleTime: 1000 * 60 * 5,
  });

  useEffect(() => {
    if (profileData?.user) {
      updateUser(profileData.user);
    }
    setLoadingProfile(false);
  }, [profileData, updateUser]);

  useEffect(() => {
    let ignore = false;

    const fetchTabContent = async () => {
      setLoadingListings(true);
      try {
        let data = [];
        if (activeTab === 'listings') {
          data = await getJson('/properties/mine', token);
        } else if (activeTab === 'favorites') {
          data = await getJson('/properties/saved', token);
        }
        if (!ignore) {
          setMyListings(Array.isArray(data) ? data : []);
        }
      } catch {
        if (!ignore) {
          setMyListings([]);
        }
      } finally {
        if (!ignore) {
          setLoadingListings(false);
        }
      }
    };

    if (token && user) {
      fetchTabContent();
    } else {
      setLoadingListings(false);
    }

    return () => {
      ignore = true;
    };
  }, [token, user, activeTab]);

  const handleDelete = async (id) => {
    try {
      await deleteJson(`/properties/${id}`, token);
      setMyListings((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setShowErrorDialog({ show: true, message: err.message || 'Failed to delete listing' });
    } finally {
      setDeleteId(null);
    }
  };

  const handleToggleStatus = async (propertyId, newStatus) => {
    try {
      await patchJson(`/properties/${propertyId}/status`, { status: newStatus }, token);
      setMyListings(prev => prev.map(p =>
        p.id === propertyId ? { ...p, status: newStatus } : p
      ));
    } catch (err) {
      setShowErrorDialog({ show: true, message: err.message || 'Failed to update property status' });
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await deleteJson('/auth/me', token);
      signOut();
      navigate('/');
    } catch (err) {
      setShowErrorDialog({ show: true, message: err.message || 'Failed to delete account.' });
    } finally {
      setShowDeleteAccountModal(false);
    }
  };

  if (loadingProfile || isProfileLoading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <ProfileSkeleton />
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <EditProfileModal
        isOpen={showEditProfileModal}
        onClose={() => setShowEditProfileModal(false)}
      />
      <ConfirmDialog isOpen={showDeleteAccountModal} onClose={() => setShowDeleteAccountModal(false)} onConfirm={handleDeleteAccount} title="Delete Account?" message="Are you sure you want to delete your account? This action is irreversible and all your data will be lost." confirmText="Delete Account" />
      <ConfirmDialog isOpen={showErrorDialog.show} onClose={() => setShowErrorDialog({ show: false, message: '' })} onConfirm={() => setShowErrorDialog({ show: false, message: '' })} title="Error" message={showErrorDialog.message} confirmText="OK" confirmButtonClass="bg-accent-gold hover:bg-yellow-500 text-primary-500" />

      <main className="pt-32 pb-20 max-w-7xl mx-auto px-4 md:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Sidebar Info */}
          <aside className="lg:w-80 shrink-0">
            <div className="bg-white/60 backdrop-blur-xl border border-slate-200 p-8 rounded-3xl sticky top-32 shadow-sm">
              <div className="relative w-32 h-32 mx-auto mb-6">
                <img
                  src={mockUser.avatar}
                  alt={user?.name || 'User Avatar'}
                  className="w-full h-full rounded-2xl object-cover ring-4 ring-primary-500/20"
                />
                <button className="absolute -bottom-2 -right-2 w-10 h-10 rounded-xl bg-primary-600 text-white flex items-center justify-center border-4 border-white hover:bg-primary-500 transition-all shadow-md">
                  <Camera size={18} />
                </button>
              </div>

              <div className="text-center mb-8">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <h2 className="text-2xl font-bold text-slate-800">{mockUser.name}</h2>
                  {mockUser.verified && <ShieldCheck className="w-5 h-5 text-primary-600" />}
                </div>
                <p className="text-primary-600 font-semibold text-sm uppercase tracking-widest">{user?.role}</p>
                <p className="text-slate-800 text-sm mt-1">Member since {mockUser.joined}</p>
              </div>

              <div className="space-y-4 pt-8 border-t border-slate-200">
                <div className="flex items-center gap-3 text-slate-800">
                  <Mail className="w-5 h-5 text-primary-600 shrink-0" />
                  <span className="text-sm truncate">{mockUser.email}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-800">
                  <Phone className="w-5 h-5 text-primary-600 shrink-0" />
                  <span className="text-sm">{mockUser.phone}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-800">
                  <MapPin className="w-5 h-5 text-primary-600 shrink-0" />
                  <span className="text-sm truncate">
                    {user?.city ? `${user.city}, Pakistan` : 'City not set'}
                  </span>
                </div>

                {userType === 'AGENT' && (
                  <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200">
                    <div className="text-center">
                      <p className="text-slate-800 font-bold text-lg">{myListings.length}</p>
                      <p className="text-slate-800 text-xs">Listings</p>
                    </div>
                    <div className="text-center">
                      <p className="text-slate-800 font-bold text-lg">{(myListings.reduce((acc, p) => acc + (p.views || 0), 0))}</p>
                      <p className="text-slate-800 text-xs">Views</p>
                    </div>
                    <div className="text-center">
                      <p className="text-slate-800 font-bold text-lg">{(myListings.reduce((acc, p) => acc + (p.responses || 0), 0))}</p>
                      <p className="text-slate-800 text-xs">Responses</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-12 space-y-2">
                <button
                  onClick={() => setShowEditProfileModal(true)}
                  className="btn-secondary w-full justify-start gap-3"
                >
                  <Settings size={18} />
                  Edit Profile
                </button>
                {userType === 'TENANT' && (
                  <button onClick={() => setShowDeleteAccountModal(true)} className="btn-secondary w-full justify-start gap-3 text-rose-500 hover:bg-rose-50 hover:border-rose-200">
                    <Trash2 size={18} /> Delete Account
                  </button>
                )}
                <button
                  type="button"
                  onClick={signOut}
                  className="btn-secondary w-full justify-start gap-3 text-rose-500 hover:bg-rose-50 hover:border-rose-200"
                >
                  <LogOut size={18} />
                  Sign Out
                </button>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            <div className="flex gap-8 mb-8 border-b border-theme-border">
              <button
                onClick={() => setActiveTab('listings')}
                className={`pb-4 px-2 font-bold text-sm sm:text-lg transition-all relative ${activeTab === 'listings' ? 'text-primary-600' : 'text-slate-800 hover:text-slate-900'}`}
              >
                {userType === 'AGENT' ? 'My Listings' : 'Recent Views'}
                {activeTab === 'listings' && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-1 bg-primary-500 rounded-full" />}
              </button>
              <button
                onClick={() => setActiveTab('favorites')}
                className={`pb-4 px-2 font-bold text-sm sm:text-lg transition-all relative ${activeTab === 'favorites' ? 'text-primary-600' : 'text-slate-800 hover:text-slate-900'}`}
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
                          <PropertyCard property={p} showSavedButton={false} />
                          <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => navigate(`/post-property/${p.id}`)}
                              className="w-9 h-9 rounded-full bg-primary-600/90 text-white flex items-center justify-center hover:bg-primary-700 transition-colors shadow-lg"
                              title="Edit listing"
                            >
                              <Edit size={14} />
                            </button>
                            <div className="relative">
                              <select
                                value={p.status}
                                onChange={(e) => handleToggleStatus(p.id, e.target.value)}
                                className="w-9 h-9 rounded-full bg-slate-600/90 text-white text-xs appearance-none text-center cursor-pointer hover:bg-slate-500 transition-colors shadow-lg"
                                title="Change status"
                              >
                                <option value="AVAILABLE">Available</option>
                                <option value="SOLD">Sold</option>
                                <option value="RENTED">Rented</option>
                              </select>
                              <CheckCircle2 size={14} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none text-white" />
                            </div>
                            <span className="text-xs text-white bg-black/40 rounded-full px-2 py-1 flex items-center gap-1 backdrop-blur-sm">
                              <Eye size={12} /> {p.views || 0}
                            </span>
                            <span className="text-xs text-white bg-black/40 rounded-full px-2 py-1 flex items-center gap-1 backdrop-blur-sm">
                              <MessageSquareText size={12} /> {p.responses || 0}
                            </span>
                            <button
                              onClick={() => setDeleteId(p.id)}
                              className="w-9 h-9 rounded-full bg-rose-500/90 text-white flex items-center justify-center hover:bg-rose-600 transition-colors shadow-lg"
                              title="Delete listing"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                          <AnimatePresence>
                            {deleteId === p.id && (
                              <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="absolute inset-0 z-20 bg-white/90 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center p-6"
                              >
                                <AlertTriangle className="w-10 h-10 text-rose-400 mb-3" />
                                <p className="text-slate-800 font-bold mb-1">Delete Listing?</p>
                                <p className="text-slate-800 text-sm text-center mb-4">This action cannot be undone.</p>
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => setDeleteId(null)}
                                    className="btn-secondary px-4 py-2 text-sm"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    onClick={() => handleDelete(p.id)}
                                    className="px-4 py-2 text-sm bg-rose-600 hover:bg-rose-500 text-white rounded-xl font-semibold transition-all"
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
                        <div className="w-20 h-20 bg-slate-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
                          <HomeIcon className="w-10 h-10 text-slate-300" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-800 mb-2">
                          {userType === 'AGENT' ? 'No Listings Yet' : 'No Recent Views'}
                        </h3>
                        <p className="text-slate-800 mb-8 max-w-md mx-auto">
                          {userType === 'AGENT'
                            ? "You haven't posted any properties yet. Start listing your first property today!"
                            : "Properties you view will appear here. Start browsing to find your dream home!"}
                        </p>
                        {userType === 'AGENT' ? (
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
                    <div className="w-20 h-20 bg-slate-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
                      <Heart className="w-10 h-10 text-slate-300" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 mb-2">No Saved Properties</h3>
                    <p className="text-slate-800 mb-8 max-w-md mx-auto">
                      {myListings.length > 0
                        ? "You haven't saved any properties yet. Click the heart icon on any listing to save it here."
                        : "You have no saved properties yet. Start browsing to find your dream home!"}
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
