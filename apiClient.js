import axios from 'axios';

// Expo tunnel hostnames are not your backend host. Keep this pointed at the PC running
// the backend so Expo Go can reach http://<PC_IP>:5002/api/health.
// Override with EXPO_PUBLIC_DEV_IP if your LAN IP changes.
const DEV_IP = process.env.EXPO_PUBLIC_DEV_IP || '192.168.100.250'; // Verify this matches your 'ipconfig'
const DEV_PORT = process.env.EXPO_PUBLIC_DEV_PORT || '5000';

const normalizeApiBaseUrl = (url) => {
  if (!url) return '';
  // Ensures the URL ends with /api/v1 to match your index.js routes
  const cleanUrl = url.replace(/\/+$/, '');
  if (cleanUrl.endsWith('/api/v1')) return cleanUrl;
  if (cleanUrl.endsWith('/api')) return `${cleanUrl}/v1`;
  return `${cleanUrl}/api/v1`;
};

// In development, we use the Local IP of your PC. 
// Avoid using the Ngrok URL for the backend API unless you are running a separate tunnel for the backend.
const BASE_URL = normalizeApiBaseUrl(
  process.env.EXPO_PUBLIC_API_BASE_URL || 
  (__DEV__ ? `http://${DEV_IP}:${DEV_PORT}` : 'https://your-production-url.com/api')
);

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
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
