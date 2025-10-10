import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

interface PublicRouteProps {
  children: React.ReactNode;
  redirectTo?: string;
}

const PublicRoute: React.FC<PublicRouteProps> = ({ 
  children, 
  redirectTo = '/home' 
}) => {
  const { user, loading } = useAuth();

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-horizop-gold"></div>
      </div>
    );
  }

  // If user is authenticated, redirect to the specified route
  if (user) {
    return <Navigate to={redirectTo} replace />;
  }

  // If user is not authenticated, show the public content
  return <>{children}</>;
};

export default PublicRoute;
