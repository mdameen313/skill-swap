const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

async function request(endpoint, options = {}) {
  const { method = 'GET', body, token } = options;
  
  const headers = {
    'Content-Type': 'application/json',
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const config = {
    method,
    headers,
  };
  
  if (body) {
    config.body = JSON.stringify(body);
  }
  
  const res = await fetch(`${API_BASE}${endpoint}`, config);
  
  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: 'Something went wrong' }));
    throw new Error(error.detail || 'Request failed');
  }
  
  return res.json();
}

export const api = {
  // Auth
  signup: (data) => request('/auth/signup', { method: 'POST', body: data }),
  login: (data) => request('/auth/login', { method: 'POST', body: data }),
  
  // Profile
  onboard: (data, token) => request('/profile/onboard', { method: 'POST', body: data, token }),
  getProfile: (userId) => request(`/profile/${userId}`),
  updateProfile: (data, token) => request('/profile/update', { method: 'POST', body: data, token }),
  
  // Matches
  getMatches: (userId, token) => request(`/matches/${userId}`, { token }),
  
  // Sessions
  requestSession: (data, token) => request('/sessions/request', { method: 'POST', body: data, token }),
  respondSession: (data, token) => request('/sessions/respond', { method: 'POST', body: data, token }),
  completeSession: (data, token) => request('/sessions/complete', { method: 'POST', body: data, token }),
  getUserSessions: (userId, token) => request(`/sessions/${userId}`, { token }),
  
  // Discover
  discover: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/discover${query ? '?' + query : ''}`);
  },
  
  // Skills & Leaderboard
  trending: () => request('/skills/trending'),
  leaderboard: () => request('/leaderboard'),
};
