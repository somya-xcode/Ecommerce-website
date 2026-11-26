import { createSlice } from '@reduxjs/toolkit';

const getInitialCart = () => {
  const localData = localStorage.getItem('cartItems');
  return localData ? JSON.parse(localData) : [];
};

const calculateTotals = (items) => {
  const count = items.reduce((acc, item) => acc + item.quantity, 0);
  const total = items.reduce((acc, item) => acc + item.quantity * item.price, 0);
  return { count, total: Number(total.toFixed(2)) };
};

const initialItems = getInitialCart();
const { count, total } = calculateTotals(initialItems);

const initialState = {
  items: initialItems,
  cartCount: count,
  cartTotal: total,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const { product, quantity = 1 } = action.payload;
      const existItem = state.items.find((item) => item.product === product._id);

      if (existItem) {
        existItem.quantity = Math.min(existItem.quantity + quantity, product.stock);
      } else {
        state.items.push({
          product: product._id,
          name: product.name,
          price: product.price,
          image: product.images?.[0] || '/uploads/placeholder.jpg',
          quantity: Math.min(quantity, product.stock),
          stock: product.stock,
        });
      }
      // Save to localStorage
      localStorage.setItem('cartItems', JSON.stringify(state.items));
      // Recalculate totals
      const totals = calculateTotals(state.items);
      state.cartCount = totals.count;
      state.cartTotal = totals.total;
    },
    removeFromCart: (state, action) => {
      const productId = action.payload;
      state.items = state.items.filter((item) => item.product !== productId);
      
      // Save to localStorage
      localStorage.setItem('cartItems', JSON.stringify(state.items));
      // Recalculate totals
      const totals = calculateTotals(state.items);
      state.cartCount = totals.count;
      state.cartTotal = totals.total;
    },
    updateQuantity: (state, action) => {
      const { productId, quantity } = action.payload;
      if (quantity <= 0) {
        state.items = state.items.filter((item) => item.product !== productId);
      } else {
        const item = state.items.find((item) => item.product === productId);
        if (item) {
          item.quantity = Math.min(quantity, item.stock);
        }
      }
      // Save to localStorage
      localStorage.setItem('cartItems', JSON.stringify(state.items));
      // Recalculate totals
      const totals = calculateTotals(state.items);
      state.cartCount = totals.count;
      state.cartTotal = totals.total;
    },
    clearCart: (state) => {
      state.items = [];
      localStorage.removeItem('cartItems');
      state.cartCount = 0;
      state.cartTotal = 0;
    },
    replaceCart: (state, action) => {
      state.items = action.payload;
      localStorage.setItem('cartItems', JSON.stringify(state.items));
      const totals = calculateTotals(state.items);
      state.cartCount = totals.count;
      state.cartTotal = totals.total;
    },
  },
});

export const { addToCart, removeFromCart, updateQuantity, clearCart, replaceCart } = cartSlice.actions;
export default cartSlice.reducer;
