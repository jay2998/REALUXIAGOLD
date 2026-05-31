const express = require('express');
const axios = require('axios');

// Server uses CLOUDINARY/LocationIQ keys from environment variables only.


const router = express.Router();

router.get('/geocode', async (req, res) => {
  const { address } = req.query;

  if (!address || typeof address !== 'string') {
    return res.status(400).json({ message: 'Missing or invalid address query parameter' });
  }

  const apiKey = process.env.LOCATIONIQ_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ message: 'Geocoding service not configured', hint: 'Missing LOCATIONIQ_API_KEY on Backend runtime' });
  }


  try {
    const query = encodeURIComponent(`${address}, Pakistan`);
    const url = `https://us1.locationiq.com/v1/search?key=${apiKey}&q=${query}&format=json&limit=1`;

    const response = await axios.get(url);
    const data = response.data;

    if (Array.isArray(data) && data.length > 0) {
      const { lat, lon } = data[0];
      return res.json({ lat: Number(lat), lng: Number(lon) });
    }

    return res.status(404).json({ message: 'Address not found' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to geocode address', error: err?.message });
  }
});

module.exports = router;

