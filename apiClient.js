import axios from 'axios';

// Run 'ipconfig' in cmd and use the IPv4 address shown (e.g., 192.168.1.5)
// Ensure your iPhone and PC are on the same Wi-Fi network
const DEV_IP = '192.168.1.15'; 

const BASE_URL = __DEV__ 
  ? `http://${DEV_IP}:5000/api/v1`
  : 'https://your-production-url.com/api/v1';

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Basic logger to help debug connections on physical devices
apiClient.interceptors.request.use(request => {
  console.log(`📡 Sending ${request.method.toUpperCase()} to ${request.url}`);
  return request;
});

apiClient.interceptors.response.use(
  response => response,
  error => {
    console.error('❌ API Error:', error.message);
    return Promise.reject(error);
  }
);

export default apiClient;