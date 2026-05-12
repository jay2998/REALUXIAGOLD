/**
 * Geocoding Service using LocationIQ
 * Converts a text address into Latitude and Longitude for Map integration.
 */
const geocodeAddress = async (address) => {
  const apiKey = process.env.LOCATIONIQ_API_KEY;
  
  if (!apiKey) {
    console.warn('[Geocoding] Missing LOCATIONIQ_API_KEY. Skipping geocoding.');
    return null;
  }

  try {
    // We append ", Pakistan" to the query to improve accuracy for local listings
    const query = encodeURIComponent(`${address}, Pakistan`);
    const url = `https://us1.locationiq.com/v1/search?key=${apiKey}&q=${query}&format=json&limit=1`;

    const response = await fetch(url);
    if (!response.ok) return null;

    const data = await response.json();
    if (data && data.length > 0) {
      return {
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon) // LocationIQ uses 'lon' for longitude
      };
    }
  } catch (error) {
    console.error('[Geocoding Error]:', error.message);
  }
  return null;
};

module.exports = { geocodeAddress };