import API from './api';

export const getServerCart = async () => {
  const response = await API.get('/cart');
  return response.data.items;
};

export const addServerCartItem = async (productId, quantity) => {
  const response = await API.post('/cart', { productId, quantity });
  return response.data.items;
};

export const updateServerCartItem = async (productId, quantity) => {
  const response = await API.put(`/cart/${productId}`, { quantity });
  return response.data.items;
};

export const removeServerCartItem = async (productId) => {
  const response = await API.delete(`/cart/${productId}`);
  return response.data.items;
};

export const clearServerCart = async () => {
  const response = await API.delete('/cart');
  return response.data.items;
};
