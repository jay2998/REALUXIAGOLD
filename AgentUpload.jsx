import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { uploadMedia } from '../lib/upload';
import { PlusCircle, Image as ImageIcon, Video, XCircle } from 'lucide-react';
import { resolveImageUrl } from '../lib/resolveImageUrl'; // Import the new utility
import apiClient from '../../../apiClient'; // Assuming apiClient is in the root

const AgentUpload = () => {
  const [propertyName, setPropertyName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [category, setCategory] = useState('Apartment');
  const [purpose, setPurpose] = useState('sale');
  const [amenities, setAmenities] = useState([]);
  const [mediaFiles, setMediaFiles] = useState([]); // Stores { uri, type, url (after upload) }
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const availableAmenities = ['Security', 'Pool', 'Gym', 'Parking', 'Gas', 'Balcony', 'Garden', 'Furnished'];

  const handleAmenityToggle = (amenity) => {
    setAmenities(prev =>
      prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity]
    );
  };

  const handleMediaUpload = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await uploadMedia();
      if (result && result.url) {
        setMediaFiles(prev => [...prev, { uri: result.url, type: result.type, name: result.name }]);
        setSuccess('Media uploaded successfully!');
      } else {
        setError('Media upload cancelled or failed.');
      }
    } catch (err) {
      console.error('Media upload error:', err);
      setError('Failed to upload media. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveMedia = (uriToRemove) => {
    setMediaFiles(prev => prev.filter(file => file.uri !== uriToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    const propertyData = {
      propertyName,
      description,
      price,
      city,
      address,
      category,
      purpose,
      amenities,
      media: mediaFiles.map(file => ({ url: file.uri, type: file.type })),
    };

    try {
      // Assuming a backend endpoint for adding properties
      const response = await apiClient.post('/properties/add', propertyData);
      if (response.status === 201) {
        setSuccess('Property listed successfully!');
        // Clear form
        setPropertyName('');
        setDescription('');
        setPrice('');
        setCity('');
        setAddress('');
        setCategory('Apartment');
        setPurpose('sale');
        setAmenities([]);
        setMediaFiles([]);
      } else {
        setError('Failed to list property. Please check your input.');
      }
    } catch (err) {
      console.error('Property submission error:', err);
      setError('An error occurred while listing the property. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#030712] text-white font-sans">
      <Navbar />
      <main className="pt-28 pb-20 max-w-3xl mx-auto px-6">
        <h1 className="text-3xl font-bold mb-8 text-center bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
          List Your Property
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6 glass-card p-8 rounded-3xl">
          <div>
            <label htmlFor="propertyName" className="block text-sm font-medium text-slate-300 mb-2">Property Name</label>
            <input
              type="text"
              id="propertyName"
              value={propertyName}
              onChange={(e) => setPropertyName(e.target.value)}
              className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 focus:ring-primary-500 focus:border-primary-500"
              required
            />
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-slate-300 mb-2">Description</label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows="5"
              className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 focus:ring-primary-500 focus:border-primary-500"
              required
            ></textarea>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="price" className="block text-sm font-medium text-slate-300 mb-2">Price (PKR)</label>
              <input
                type="number"
                id="price"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 focus:ring-primary-500 focus:border-primary-500"
                required
              />
            </div>
            <div>
              <label htmlFor="city" className="block text-sm font-medium text-slate-300 mb-2">City</label>
              <input
                type="text"
                id="city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 focus:ring-primary-500 focus:border-primary-500"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="address" className="block text-sm font-medium text-slate-300 mb-2">Address</label>
            <input
              type="text"
              id="address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 focus:ring-primary-500 focus:border-primary-500"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-slate-300 mb-2">Category</label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="Apartment">Apartment</option>
                <option value="House">House</option>
                <option value="Land">Land</option>
                <option value="Commercial">Commercial</option>
              </select>
            </div>
            <div>
              <label htmlFor="purpose" className="block text-sm font-medium text-slate-300 mb-2">Purpose</label>
              <select
                id="purpose"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="sale">For Sale</option>
                <option value="rent">For Rent</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Amenities</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {availableAmenities.map(item => (
                <label key={item} className="flex items-center gap-2 cursor-pointer text-slate-400 hover:text-slate-200">
                  <input
                    type="checkbox"
                    checked={amenities.includes(item)}
                    onChange={() => handleAmenityToggle(item)}
                    className="form-checkbox h-4 w-4 text-primary-600 rounded border-slate-700 bg-slate-800 focus:ring-primary-500"
                  />
                  {item}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Property Media (Images/Videos)</label>
            <button
              type="button"
              onClick={handleMediaUpload}
              disabled={loading}
              className="btn-secondary flex items-center gap-2 px-4 py-2 rounded-lg"
            >
              <PlusCircle size={20} /> {loading ? 'Uploading...' : 'Add Image/Video'}
            </button>
            <div className="mt-4 grid grid-cols-3 gap-4">
              {mediaFiles.map((file, index) => (
                <div key={index} className="relative w-full h-24 rounded-lg overflow-hidden border border-slate-700">
                  {file.type.startsWith('image') ? (
                    <img src={resolveImageUrl(file.uri)} alt={`Property media ${index}`} className="w-full h-full object-cover" />
                  ) : (
                    <video src={file.uri} controls className="w-full h-full object-cover" />
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemoveMedia(file.uri)}
                    className="absolute top-1 right-1 bg-red-600 rounded-full p-1 text-white hover:bg-red-700"
                  >
                    <XCircle size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}
          {success && <p className="text-green-500 text-sm">{success}</p>}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-3 rounded-lg shadow-xl shadow-primary-600/20"
          >
            {loading ? 'Submitting...' : 'List Property'}
          </button>
        </form>
      </main>
      <Footer />
    </div>
  );
};

export default AgentUpload;