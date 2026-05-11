const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  const contentType = response.headers.get('content-type') || '';
  const body = contentType.includes('application/json') ? await response.json() : await response.text();

  if (!response.ok) {
    const message = typeof body === 'object' && body ? body.message || 'Request failed' : 'Request failed';
    throw new Error(message);
  }

  return body;
}

export const api = {
  request,
  overview: () => request('/api/overview'),
  me: () => request('/api/me'),
  login: (role, payload) => request(`/api/auth/${role}/login`, { method: 'POST', body: JSON.stringify(payload) }),
  signup: (role, payload) => request(`/api/auth/${role}/signup`, { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => request('/api/logout', { method: 'POST' }),
  farmerDashboard: () => request('/api/farmer/dashboard'),
  farmerProfile: () => request('/api/farmer/profile'),
  updateFarmerProfile: (payload) => request('/api/farmer/profile', { method: 'PUT', body: JSON.stringify(payload) }),
  farmerGrowth: (payload) => request('/api/farmer/growth', { method: 'POST', body: JSON.stringify(payload) }),
  farmerGrowthRows: () => request('/api/farmer/growth'),
  listGrowthRow: (id) => request(`/api/farmer/growth/${id}/list`, { method: 'POST' }),
  unlistGrowthRow: (id) => request(`/api/farmer/growth/${id}/unlist`, { method: 'POST' }),
  verifyGrowthRow: (id, payload) => request(`/api/farmer/growth/${id}/verify`, { method: 'POST', body: JSON.stringify(payload) }),
  farmerSaleChain: () => request('/api/farmer/sale-chain'),
  farmerSoldCredits: () => request('/api/farmer/sold-credits'),
  farmerProducts: () => request('/api/farmer/products'),
  addFarmerProduct: (formData) => fetch(`${API_BASE}/api/farmer/products`, {
    method: 'POST',
    credentials: 'include',
    body: formData
  }).then(async (response) => {
    const body = await response.json();
    if (!response.ok) throw new Error(body.message || 'Request failed');
    return body;
  }),
  deleteProduct: (id) => request(`/api/farmer/products/${id}`, { method: 'DELETE' }),
  industrialDashboard: () => request('/api/industrial/dashboard'),
  industrialProfile: () => request('/api/industrial/profile'),
  updateIndustrialProfile: (payload) => request('/api/industrial/profile', { method: 'PUT', body: JSON.stringify(payload) }),
  industrialMarketplace: () => request('/api/industrial/marketplace'),
  industrialPay: (id, payload) => request(`/api/industrial/pay/${id}`, { method: 'POST', body: JSON.stringify(payload) }),
  industrialTransactions: () => request('/api/industrial/transactions'),
  customerProfile: () => request('/api/customer/profile'),
  updateCustomerProfile: (payload) => request('/api/customer/profile', { method: 'PUT', body: JSON.stringify(payload) }),
  customerProducts: () => request('/api/customer/products'),
  customerCart: () => request('/api/customer/cart'),
  addToCart: (id) => request(`/api/customer/cart/${id}`, { method: 'POST' }),
  removeFromCart: (cartId) => request(`/api/customer/cart/${cartId}`, { method: 'DELETE' }),
  checkout: (payload) => request('/api/customer/checkout', { method: 'POST', body: JSON.stringify(payload) }),
  customerPurchases: () => request('/api/customer/purchases'),
  predictGrowth: (payload) => request('/api/ai/predict-growth', { method: 'POST', body: JSON.stringify(payload) })
};
