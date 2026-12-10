const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}

async function request(path, options = {}) {
  const { method = 'GET', body, tokenType = 'user', headers = {} } = options;

  const tokenKey = tokenType === 'admin' ? 'stayease_admin_token' : 'stayease_token';
  const token = localStorage.getItem(tokenKey);

  const reqHeaders = {
    'Content-Type': 'application/json',
    ...headers,
  };
  if (token) {
    reqHeaders.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: reqHeaders,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) {
    return null;
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const detail =
      typeof data?.detail === 'string'
        ? data.detail
        : Array.isArray(data?.detail)
          ? data.detail.map((d) => d.msg).join(', ')
          : 'An unexpected error occurred';
    const err = new Error(detail);
    err.status = res.status;
    throw err;
  }

  return data;
}

export const api = {
  // Auth
  register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  adminLogin: (payload) => request('/auth/admin/login', { method: 'POST', body: payload }),
  getMe: () => request('/auth/me'),
  updateMe: (payload) => request('/auth/me', { method: 'PUT', body: payload }),

  // Rooms & Amenities
  getAmenities: () => request('/amenities'),
  getRooms: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        qs.append(key, String(val));
      }
    });
    const queryStr = qs.toString();
    return request(`/rooms${queryStr ? `?${queryStr}` : ''}`);
  },
  getRoom: (id) => request(`/rooms/${id}`),
  checkAvailability: (id, checkIn, checkOut, numRooms = 1) =>
    request(`/rooms/${id}/availability?check_in=${checkIn}&check_out=${checkOut}&num_rooms=${numRooms}`),
  getBookedDates: (id) => request(`/rooms/${id}/booked-dates`),
  getRoomReviews: (id) => request(`/rooms/${id}/reviews`),
  createReview: (id, payload) => request(`/rooms/${id}/reviews`, { method: 'POST', body: payload }),

  // Admin Room Management
  createRoom: (payload) => request('/rooms', { method: 'POST', body: payload, tokenType: 'admin' }),
  updateRoom: (id, payload) => request(`/rooms/${id}`, { method: 'PUT', body: payload, tokenType: 'admin' }),
  deleteRoom: (id) => request(`/rooms/${id}`, { method: 'DELETE', tokenType: 'admin' }),

  // Bookings
  createBooking: (payload) => request('/bookings', { method: 'POST', body: payload }),
  getMyBookings: () => request('/bookings/my'),
  getBooking: (id) => request(`/bookings/${id}`),
  cancelBooking: (id) => request(`/bookings/${id}/cancel`, { method: 'PATCH' }),

  // Payments
  createPayment: (payload) => request('/payments', { method: 'POST', body: payload }),
  getMyPayments: () => request('/payments/my'),
  getPayment: (id) => request(`/payments/${id}`),

  // Admin
  getAdminDashboard: () => request('/admin/dashboard', { tokenType: 'admin' }),
  getAdminBookings: () => request('/admin/bookings', { tokenType: 'admin' }),
  updateAdminBookingStatus: (id, status) =>
    request(`/admin/bookings/${id}/status`, { method: 'PATCH', body: { status }, tokenType: 'admin' }),
  getAdminUsers: () => request('/admin/users', { tokenType: 'admin' }),
  getAdminReviews: () => request('/admin/reviews', { tokenType: 'admin' }),
  deleteAdminReview: (id) => request(`/admin/reviews/${id}`, { method: 'DELETE', tokenType: 'admin' }),
};
