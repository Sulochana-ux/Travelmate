import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { getAuthItem } from '../services/api';

const AdminRoute = ({ children }) => {
  const location = useLocation();
  const token = getAuthItem('token');
  const role = getAuthItem('role');

  const isAdmin = token && (role === 'ROLE_ADMIN' || role === 'ADMIN');

  if (!isAdmin) {
    return <Navigate to="/auth?mode=admin" state={{ from: location }} replace />;
  }

  return children;
};

export default AdminRoute;
