import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

// Get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('token');
};

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('currentUser');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const likesApi = {
  // Get user's liked songs
  getLikedSongs: async () => {
    try {
      const response = await api.get('/likes');
      return response.data;
    } catch (error) {
      console.error('Error fetching liked songs:', error);
      throw error;
    }
  },

  // Add song to liked songs
  addLike: async (song) => {
    try {
      const response = await api.post('/likes', { song });
      return response.data;
    } catch (error) {
      console.error('Error adding like:', error);
      throw error;
    }
  },

  // Remove song from liked songs
  removeLike: async (songId) => {
    try {
      const response = await api.delete(`/likes/${songId}`);
      return response.data;
    } catch (error) {
      console.error('Error removing like:', error);
      throw error;
    }
  },

  // Check if song is liked
  checkLike: async (songId) => {
    try {
      const response = await api.get(`/likes/check/${songId}`);
      return response.data;
    } catch (error) {
      console.error('Error checking like:', error);
      throw error;
    }
  },
};

export default likesApi;

