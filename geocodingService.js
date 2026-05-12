const axios = require('axios');

/**
 * Converts a physical address into coordinates using LocationIQ.
 * @param {string} address - The full address string.
 * @returns {Promise<{lat: number, lng: number} | null>}
 */
const geocodeAddress = async (address) => {
    const apiKey = process.env.LOCATIONIQ_API_KEY;
    if (!apiKey) {
        console.error('LocationIQ API Key is missing in .env');
        return null;
    }

    const url = `https://us1.locationiq.com/v1/search.php?key=${apiKey}&q=${encodeURIComponent(address)}&format=json`;

    try {
        const response = await axios.get(url);
        if (response.data && response.data.length > 0) {
            return {
                lat: parseFloat(response.data[0].lat),
                lng: parseFloat(response.data[0].lon)
            };
        }
        return null;
    } catch (error) {
        console.error('LocationIQ Geocoding Error:', error.response ? error.response.data : error.message);
        return null;
    }
};

module.exports = { geocodeAddress };
