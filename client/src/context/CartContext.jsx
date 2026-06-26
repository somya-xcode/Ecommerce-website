import React, { createContext, useContext } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  addToCart as reduxAddToCart,
  removeFromCart as reduxRemoveFromCart,
  updateQuantity as reduxUpdateQuantity,
  clearCart as reduxClearCart,
} from '../redux/cartSlice';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const dispatch = useDispatch();
  const cartItems = useSelector((state) => state.cart.items);
  const cartCount = useSelector((state) => state.cart.cartCount);
  const cartTotal = useSelector((state) => state.cart.cartTotal);

  const addToCart = (product, quantity = 1) => {
    dispatch(reduxAddToCart({ product, quantity }));
  };

  const removeFromCart = (productId) => {
    dispatch(reduxRemoveFromCart(productId));
  };

  const updateQuantity = (productId, quantity) => {
    dispatch(reduxUpdateQuantity({ productId, quantity }));
  };

  const clearCart = () => {
    dispatch(reduxClearCart());
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
