let API_BASE_URL = (process.env.EXPO_PUBLIC_API_BASE_URL || 'https://36a9-39-58-160-253.ngrok-free.app/api').replace(/\/$/, '');
// Fix if tunnel script appended /v1
if (API_BASE_URL.endsWith('/api/v1')) {
  API_BASE_URL = API_BASE_URL.replace('/api/v1', '/api');
}

const parseError = async (response) => {
  try {
    const data = await response.json();
    return data?.message || 'Request failed';
  } catch {
    return 'Request failed';
  }
};

export const getJson = async (path, token) => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!response.ok) throw new Error(await parseError(response));
  return response.json();
};

export const postJson = async (path, body, token) => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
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
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });
  if (!response.ok) throw new Error(await parseError(response));
  return response.json();
};

export const deleteJson = async (path, token) => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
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
