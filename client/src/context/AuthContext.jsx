import React, { createContext, useEffect, useContext } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getMe, login as apiLogin, signup as apiSignup } from '../services/authService';
import {
  setAuthStart,
  setAuthSuccess,
  setAuthFailed,
  logoutUser,
  setUserDetails,
} from '../redux/authSlice';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const dispatch = useDispatch();
  const { user, loading, isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        dispatch(setAuthStart());
        try {
          const userData = await getMe();
          dispatch(setUserDetails(userData));
        } catch (error) {
          console.error('Failed to load user session:', error);
          localStorage.removeItem('token');
          dispatch(setAuthFailed());
        }
      } else {
        // Not loading if no token
        dispatch(setAuthFailed());
      }
    };

    loadUser();
  }, [dispatch]);

  const login = async (email, password) => {
    dispatch(setAuthStart());
    try {
      const data = await apiLogin(email, password);
      localStorage.setItem('token', data.token);
      dispatch(setAuthSuccess({ user: data.user, token: data.token }));
      return data.user;
    } catch (error) {
      dispatch(setAuthFailed());
      throw error;
    }
  };

  const signup = async (name, email, password) => {
    dispatch(setAuthStart());
    try {
      const data = await apiSignup(name, email, password);
      localStorage.setItem('token', data.token);
      dispatch(setAuthSuccess({ user: data.user, token: data.token }));
      return data.user;
    } catch (error) {
      dispatch(setAuthFailed());
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    dispatch(logoutUser());
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signup,
        logout,
        isAuthenticated,
        isAdmin: user?.role === 'admin',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
