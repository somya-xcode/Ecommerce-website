import API from './api';

export const getProducts = async (params = {}) => {
  const response = await API.get('/products', { params });
  return response.data;
};

export const getProductById = async (id) => {
  const response = await API.get(`/products/${id}`);
  return response.data;
};

export const createProduct = async (productData) => {
  // If productData is FormData (contains files), Axios automatically sets multipart/form-data
  const response = await API.post('/products', productData);
  return response.data;
};

export const updateProduct = async (id, productData) => {
  const response = await API.put(`/products/${id}`, productData);
  return response.data;
};

export const deleteProduct = async (id) => {
  const response = await API.delete(`/products/${id}`);
  return response.data;
};

export const createProductReview = async (productId, reviewData) => {
  const response = await API.post(`/products/${productId}/reviews`, reviewData);
  return response.data;
};

export const getProductRecommendations = async (productId) => {
  const response = await API.get(`/recommendations/${productId}`);
  return response.data;
};
