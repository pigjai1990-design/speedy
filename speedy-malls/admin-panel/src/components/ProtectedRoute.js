import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAdminStore } from '../utils/store';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAdminStore();
  return isAuthenticated ? children : <Navigate to="/login" />;
};

export default ProtectedRoute;
