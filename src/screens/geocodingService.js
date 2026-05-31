/**
 * Geocoding Service using LocationIQ
 * Converts a text address into Latitude and Longitude for Map integration.
 */
const { getJson } = require('../lib/api'); // Assuming getJson is available or import axios directly

const geocodeAddress = async (address) => {
  try {
    // Call your backend geocoding endpoint
    const response = await getJson(`/geocode?address=${encodeURIComponent(address)}`);
    
    if (response && response.lat && response.lng) {
      return { lat: response.lat, lng: response.lng };
    } else {
      console.warn('[Geocoding] No coordinates found for address:', address);
      return null;
    }
  } catch (error) {
    console.error('[Frontend Geocoding Error]:', error.message);
  }
  return null;
};

module.exports = { geocodeAddress };