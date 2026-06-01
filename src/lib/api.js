import Constants from 'expo-constants';

const getExpoDevHost = () => {
  const hostUri =
    Constants.expoConfig?.hostUri ||
    Constants.manifest2?.extra?.expoClient?.hostUri ||
    Constants.manifest?.debuggerHost ||
    '';

  return hostUri.split(':')[0];
};

const getDefaultApiBaseUrl = () => {
  const devHost = getExpoDevHost();
  if (devHost && devHost !== 'localhost' && devHost !== '127.0.0.1') {
    return `http://${devHost}:5002/api`;
  }
  return 'http://localhost:5002/api';
};

/**
 * API base URL - reads from env or derives the LAN host Expo is using.
 * Backend runs at PORT=5002 and mounts routes under /api.
 */
// For Expo Go on a physical phone, set EXPO_PUBLIC_API_BASE_URL to:
// http://YOUR_COMPUTER_LAN_IP:5002/api
let API_BASE_URL = (process.env.EXPO_PUBLIC_API_BASE_URL || getDefaultApiBaseUrl()).replace(/\/$/, '');

// Normalize common typo: 192.1668.x.x -> 192.168.x.x
API_BASE_URL = API_BASE_URL.replace('192.1668.100.9', '192.168.100.9');

if (API_BASE_URL.endsWith('/api/v1')) {
  API_BASE_URL = API_BASE_URL.replace('/api/v1', '/api');
}

// Warn if base URL doesn't look like it targets the backend prefix.
if (!API_BASE_URL.includes('/api')) {
  console.warn('[API] API_BASE_URL does not include /api prefix:', API_BASE_URL);
}

// DEBUG: log the actual URL being used (visible in Metro logs)
console.log('[API] Using base URL:', API_BASE_URL);

const parseError = async (response) => {
  try {
    const data = await response.json();
    return data?.message || `Server error (${response.status})`;
  } catch {
    return `Server error (${response.status})`;
  }
};

// Fetch with timeout to prevent infinite loading
const fetchWithTimeout = (url, options, timeout = 15000) => {
  console.log('[API] Requesting:', url);
  return Promise.race([
    fetch(url, options),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`Request timed out. Could not reach: ${url}. Make sure the backend is running on port 5002, your phone is on the same network, and Windows Firewall allows Node.js inbound connections.`)), timeout)
    ),
  ]);
};

export const getJson = async (path, token) => {
  const response = await fetchWithTimeout(`${API_BASE_URL}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!response.ok) throw new Error(await parseError(response));
  return response.json();
};

export const postJson = async (path, body, token) => {
  const response = await fetchWithTimeout(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(await parseError(response));
  return response.json();
};

export const postFormData = async (path, formData, token) => {
  const response = await fetchWithTimeout(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });
  if (!response.ok) throw new Error(await parseError(response));
  return response.json();
};

export const putFormData = async (path, formData, token) => {
  const response = await fetchWithTimeout(`${API_BASE_URL}${path}`, {
    method: 'PUT',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });
  if (!response.ok) throw new Error(await parseError(response));
  return response.json();
};

export const patchJson = async (path, body, token) => {
  const response = await fetchWithTimeout(`${API_BASE_URL}${path}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(await parseError(response));
  return response.json();
};

export const deleteJson = async (path, token) => {
  const response = await fetchWithTimeout(`${API_BASE_URL}${path}`, {
    method: 'DELETE',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!response.ok) throw new Error(await parseError(response));
  return response.json();
};

export const formatPrice = (price) => {
  if (!price && price !== 0) return 'Price on Request';
  let num = price;
  if (typeof price === 'string') {
    const clean = price.replace(/[^0-9.]/g, '');
    const lower = price.toLowerCase();
    if (lower.includes('crore')) num = parseFloat(clean) * 10000000;
    else if (lower.includes('lakh')) num = parseFloat(clean) * 100000;
    else num = parseFloat(clean);
  }
  if (isNaN(num)) return 'Price on Request';
  if (num >= 10000000) {
    const crore = num / 10000000;
    return `Rs. ${crore % 1 === 0 ? crore : crore.toFixed(2)} Crore`;
  }
  if (num >= 100000) {
    const lakh = num / 100000;
    return `Rs. ${lakh % 1 === 0 ? lakh : lakh.toFixed(2)} Lakh`;
  }
  return `Rs. ${num.toLocaleString('en-PK')}`;
};

export const getWhatsAppLink = (phone, message = '') => {
  if (!phone) return null;
  let cleaned = String(phone).replace(/\D/g, '');
  if (cleaned.startsWith('0')) cleaned = '92' + cleaned.slice(1);
  if (!cleaned.startsWith('92')) cleaned = '92' + cleaned;
  return `https://wa.me/${cleaned}?text=${encodeURIComponent(message)}`;
};
