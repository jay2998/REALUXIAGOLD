import axios from 'axios';

// Expo tunnel hostnames are not your backend host. Keep this pointed at the PC running
// the backend so Expo Go can reach http://<PC_IP>:5002/api/health.
// Override with EXPO_PUBLIC_DEV_IP if your LAN IP changes.
const DEV_IP = process.env.EXPO_PUBLIC_DEV_IP || '192.168.100.250'; // Replace with your actual IPv4
const DEV_PORT = process.env.EXPO_PUBLIC_DEV_PORT || '5002';

const normalizeApiBaseUrl = (url) => {
  if (!url) return '';
  // Ensures the URL ends with /api to match your server.js routes
  const cleanUrl = url.replace(/\/+$/, '');
  if (cleanUrl.endsWith('/api')) return cleanUrl; // If it already ends with /api, keep it
  return `${cleanUrl.replace(/\/api(\/v1)?\/?$/, '')}/api`; // Otherwise, ensure it ends with /api
};

// In development, we use the Local IP of your PC. 
let rawBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL || 'https://lemon-windows-press.loca.lt';

if (__DEV__ && (!rawBaseUrl || rawBaseUrl.includes('localhost'))) {
  // Fallback to local IP only works if phone and PC are on the same Wi-Fi
  rawBaseUrl = rawBaseUrl || `http://${DEV_IP}:${DEV_PORT}`;
}

const BASE_URL = normalizeApiBaseUrl(rawBaseUrl || 'https://your-production-url.com/api');

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Basic logger to help debug connections on physical devices
apiClient.interceptors.request.use(request => {
  const fullUrl = `${request.baseURL || ''}${request.url || ''}`;
  console.log(`📡 [Axios] ${request.method?.toUpperCase()} -> ${fullUrl}`);
  
  if (__DEV__) {
    if (!request.baseURL || request.baseURL.includes('undefined')) {
      console.warn('⚠️  [Axios] API Base URL is undefined. Is .env.local missing?');
    }
    if (fullUrl.includes('localhost')) {
      console.warn('⚠️  [Axios] Requesting "localhost" from a physical device will fail. Use the Tunnel URL or your LAN IP.');
    }
  }
  return request;
});

apiClient.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 502) {
      console.error('🚀 [Axios] 502 Bad Gateway: The tunnel is active, but your Backend is NOT running. Please run "npm run dev" in a separate terminal.');
    } else {
      console.error('API error:', error.message, error.response?.status || '');
    }
    return Promise.reject(error);
  }
);

export default apiClient;
