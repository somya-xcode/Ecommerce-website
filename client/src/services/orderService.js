import API from './api';

export const createRazorpayOrder = async (items) => {
  const response = await API.post('/orders/razorpay/order', { items });
  return response.data;
};

export const verifyRazorpayPayment = async (paymentData) => {
  const response = await API.post('/orders/razorpay/verify', paymentData);
  return response.data;
};

export const createOrder = async ({ items, shippingAddress, paymentMethod }) => {
  const response = await API.post('/orders', {
    items,
    shippingAddress,
    paymentMethod,
  });
  return response.data;
};

export const getMyOrders = async () => {
  const response = await API.get('/orders/myorders');
  return response.data;
};

export const getOrderById = async (id) => {
  const response = await API.get(`/orders/${id}`);
  return response.data;
};

// Admin order/stats management
export const getAdminStats = async () => {
  const response = await API.get('/admin/stats');
  return response.data;
};

export const getAdminOrders = async () => {
  const response = await API.get('/admin/orders');
  return response.data;
};

export const updateOrderStatus = async (id, status) => {
  const response = await API.put(`/admin/orders/${id}/status`, { status });
  return response.data;
};
