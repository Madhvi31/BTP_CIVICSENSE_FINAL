// src/api.js
import axios from 'axios';

// Base URL for your FastAPI Backend
const API_BASE_URL = 'http://localhost:8000';

// Create an axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 1. Analyze a Comment
export const analyzeComment = async (commentText) => {
  try {
    const response = await api.post('/analyze-comment', {
      comment: commentText
    });
    return response.data;
  } catch (error) {
    console.error("Error analyzing comment:", error);
    throw error;
  }
};

// 2. Get Recommendations
export const getRecommendations = async (commentText, userId = "user_123") => {
  try {
    const response = await api.post('/get-recommendations', {
      comment: commentText,
      user_id: userId
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching recommendations:", error);
    throw error;
  }
};

// 3. Get Visualizations
export const getVisualizations = async () => {
  try {
    const response = await api.get('/visualizations');
    return response.data;
  } catch (error) {
    console.error("Error fetching visualizations:", error);
    throw error;
  }
};

// 4. Health Check (Optional - good for debugging)
export const checkBackendHealth = async () => {
  try {
    const response = await api.get('/health');
    return response.data;
  } catch (error) {
    console.error("Backend is offline:", error);
    return null;
  }
};

export default api;

