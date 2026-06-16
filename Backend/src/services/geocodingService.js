const axios = require('axios');
const logger = require('../../utils/logger');

const geocodeAddress = async (address) => {
    const apiKey = process.env.LOCATIONIQ_API_KEY;
    if (!apiKey) {
        logger.warn('LocationIQ API Key is missing in .env');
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
        logger.warn(`No geocoding results for address: ${address}`);
        return null;
    } catch (error) {
        logger.error(`LocationIQ Geocoding Error for "${address}": ${error.response ? JSON.stringify(error.response.data) : error.message}`);
        return null;
    }
};

module.exports = { geocodeAddress };
