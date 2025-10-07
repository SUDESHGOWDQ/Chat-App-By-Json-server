import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const UserContext = createContext();

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const API_BASE = 'http://localhost:3001';

  useEffect(() => {
    // Check if user is logged in (check localStorage)
    const savedUser = localStorage.getItem('chatAppUser');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      // Get all users and find matching email/password
      const response = await axios.get(`${API_BASE}/users`);
      const foundUser = response.data.find(
        u => u.email === email && u.password === password
      );
      
      if (foundUser) {
        setUser(foundUser);
        localStorage.setItem('chatAppUser', JSON.stringify(foundUser));
        return { success: true };
      } else {
        return { success: false, error: 'Invalid email or password' };
      }
    } catch (error) {
      return { success: false, error: 'Login failed. Please try again.' };
    }
  };

  const signup = async (username, email, password) => {
    try {
      // Check if user already exists
      const response = await axios.get(`${API_BASE}/users`);
      const existingUser = response.data.find(
        u => u.email === email || u.username === username
      );
      
      if (existingUser) {
        return { success: false, error: 'User already exists with this email or username' };
      }

      // Create new user
      const newUser = {
        username,
        email,
        password,
        createdAt: new Date().toISOString()
      };

      const createResponse = await axios.post(`${API_BASE}/users`, newUser);
      const createdUser = createResponse.data;
      
      setUser(createdUser);
      localStorage.setItem('chatAppUser', JSON.stringify(createdUser));
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Signup failed. Please try again.' };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('chatAppUser');
  };

  const value = {
    user,
    login,
    signup,
    logout,
    loading
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};