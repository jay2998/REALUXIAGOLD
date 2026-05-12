const isWeb = typeof window !== 'undefined';

// Format number to Pakistani PKR string (Crore / Lakh)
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
  if (num >= 1000) {
    return `Rs. ${num.toLocaleString('en-PK')}`;
  }
  return `Rs. ${num}`;
};

// Date utilities

// formatDate (12 Jan 2024)
export const formatDate = (date) => {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('en-GB', { 
    day: '2-digit', 
    month: 'short', 
    year: 'numeric' 
  });
};

// timeAgo (2 hours ago)
export const timeAgo = (date) => {
  if (!date) return '';
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  if (seconds < 60) return 'just now';
  
  const intervals = {
    year: 31536000,
    month: 2592000,
    week: 604800,
    day: 86400,
    hour: 3600,
    minute: 60
  };

  for (const [unit, value] of Object.entries(intervals)) {
    const count = Math.floor(seconds / value);
    if (count >= 1) {
      return `${count} ${unit}${count > 1 ? 's' : ''} ago`;
    }
  }
  return 'just now';
};

export const formatPropertyAge = (createdAt) => {
  if (!createdAt) return 'New';
  return timeAgo(createdAt).replace(' ago', '');
};

// Price utilities

// parsePriceInput ("50 lakh" → 5000000)
export const parsePriceInput = (priceStr) => {
  if (!priceStr && priceStr !== 0) return 0;
  if (typeof priceStr === 'number') return priceStr;
  
  const clean = String(priceStr).replace(/[^0-9.]/g, '');
  const lower = String(priceStr).toLowerCase();
  let num = parseFloat(clean) || 0;

  if (lower.includes('crore')) num *= 10000000;
  else if (lower.includes('lakh')) num *= 100000;
  
  return num;
};

// displayPrice (Consistent naming for components)
export const displayPrice = (price) => formatPrice(price);

// priceRange (min-max display)
export const priceRange = (min, max) => {
  if (!min && !max) return 'Any Price';
  if (!min) return `Under ${formatPrice(max)}`;
  if (!max) return `${formatPrice(min)}+`;
  return `${formatPrice(min)} - ${formatPrice(max)}`;
};

// Validation utilities
export const validateEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

export const validatePhone = (phone) => {
  // Pakistani format: 03XXXXXXXXX, +923XXXXXXXXX, or 00923XXXXXXXXX
  return /^((\+92)|(0092)|(0))3[0-9]{2}[- ]?[0-9]{7}$/.test(phone);
};

export const validateUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

export const validateAddress = (address) => {
  return address && address.trim().length >= 10;
};

// Storage utilities (Environment aware)
export const setToken = (token) => {
  if (isWeb) localStorage.setItem('token', token);
};

export const getToken = () => {
  return isWeb ? localStorage.getItem('token') : null;
};

export const setUser = (user) => {
  if (isWeb) localStorage.setItem('user', JSON.stringify(user));
};

export const getUser = () => {
  if (!isWeb) return null;
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

export const clearAuth = () => {
  if (isWeb) {
    localStorage.clear();
  }
};

// Generate WhatsApp click-to-chat link for Pakistan numbers
export const getWhatsAppLink = (phone, message = '') => {
  if (!phone) return '#';
  // Normalize Pakistani number: remove non-digits, ensure +92 prefix
  let cleaned = String(phone).replace(/\D/g, '');
  if (cleaned.startsWith('0')) cleaned = '92' + cleaned.slice(1);
  if (!cleaned.startsWith('92')) cleaned = '92' + cleaned;
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${cleaned}${encoded ? '?text=' + encoded : ''}`;
};

// Format phone number for display (+92 3XX XXXXXXX)
export const formatPhone = (phone) => {
  if (!phone) return 'N/A';
  const cleaned = String(phone).replace(/\D/g, '');
  if (cleaned.length === 11 && cleaned.startsWith('92')) {
    return `+${cleaned.slice(0, 2)} ${cleaned.slice(2, 5)} ${cleaned.slice(5)}`;
  }
  return phone;
};

// Truncate text with ellipsis
export const truncate = (str, len = 100) => {
  if (!str) return '';
  return str.length > len ? str.slice(0, len) + '...' : str;
};

// Generate initials from name
export const getInitials = (name) => {
  if (!name) return 'U';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

// Analytics utilities
export const trackEvent = (name, params = {}) => {
  if (isWeb && window.gtag) {
    window.gtag('event', name, params);
  }
  // For mobile, this would hook into Firebase Analytics or similar
  console.log(`[Analytics Event]: ${name}`, params);
};

export const trackPageView = (url) => {
  trackEvent('page_view', { page_path: url });
};

export const trackSearch = (query, filters = {}) => {
  trackEvent('search', { search_term: query, ...filters });
};
