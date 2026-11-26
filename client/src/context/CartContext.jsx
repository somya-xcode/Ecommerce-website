import React, { createContext, useContext, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';
import { useAuth } from './AuthContext';
import {
  addToCart as reduxAddToCart,
  removeFromCart as reduxRemoveFromCart,
  updateQuantity as reduxUpdateQuantity,
  clearCart as reduxClearCart,
  replaceCart,
} from '../redux/cartSlice';
import {
  addServerCartItem,
  clearServerCart,
  getServerCart,
  removeServerCartItem,
  updateServerCartItem,
} from '../services/cartService';

const CartContext = createContext();
const cartSyncs = new Map();

const syncAccountCart = (userId, guestItems) => {
  if (!cartSyncs.has(userId)) {
    const sync = (async () => {
      let items = await getServerCart();
      const ownerId = localStorage.getItem('cartOwnerId');
      if (!ownerId && guestItems.length > 0) {
        for (const item of guestItems) {
          items = await addServerCartItem(item.product, item.quantity);
        }
      }
      localStorage.setItem('cartOwnerId', userId);
      return items;
    })();
    cartSyncs.set(userId, sync);
    sync.then(
      () => cartSyncs.delete(userId),
      () => cartSyncs.delete(userId)
    );
  }
  return cartSyncs.get(userId);
};

export const CartProvider = ({ children }) => {
  const dispatch = useDispatch();
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const cartItems = useSelector((state) => state.cart.items);
  const cartCount = useSelector((state) => state.cart.cartCount);
  const cartTotal = useSelector((state) => state.cart.cartTotal);
  const userId = user?.id || user?._id;

  useEffect(() => {
    if (authLoading || !isAuthenticated || !userId) return undefined;
    let active = true;

    const syncCart = async () => {
      try {
        const items = await syncAccountCart(userId, cartItems);
        if (!active) return;
        dispatch(replaceCart(items));
        localStorage.setItem('cartOwnerId', userId);
      } catch (error) {
        if (active) {
          toast.error(error.response?.data?.message || 'Could not sync your cart with your account.');
        }
      }
    };

    syncCart();
    return () => {
      active = false;
    };
  }, [authLoading, dispatch, isAuthenticated, userId]);

  const addToCart = async (product, quantity = 1) => {
    if (isAuthenticated) {
      try {
        dispatch(replaceCart(await addServerCartItem(product._id, quantity)));
        return true;
      } catch (error) {
        toast.error(error.response?.data?.message || 'Could not add this item to your cart.');
        return false;
      }
    }
    dispatch(reduxAddToCart({ product, quantity }));
    return true;
  };

  const removeFromCart = async (productId) => {
    if (isAuthenticated) {
      try {
        dispatch(replaceCart(await removeServerCartItem(productId)));
      } catch (error) {
        toast.error(error.response?.data?.message || 'Could not remove this item.');
      }
      return;
    }
    dispatch(reduxRemoveFromCart(productId));
  };

  const updateQuantity = async (productId, quantity) => {
    if (isAuthenticated) {
      try {
        const items = quantity <= 0
          ? await removeServerCartItem(productId)
          : await updateServerCartItem(productId, quantity);
        dispatch(replaceCart(items));
      } catch (error) {
        toast.error(error.response?.data?.message || 'Could not update item quantity.');
      }
      return;
    }
    dispatch(reduxUpdateQuantity({ productId, quantity }));
  };

  const clearCart = async () => {
    if (isAuthenticated) {
      try {
        await clearServerCart();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Your order was placed, but the saved cart could not be cleared.');
      }
    }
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
