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

