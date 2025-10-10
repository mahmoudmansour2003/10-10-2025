import React from 'react';
import { useAuth } from '@/context/AuthContext';

interface OptionalAuthRouteProps {
  children: React.ReactNode;
  requireAuthFor?: string[];
}

const OptionalAuthRoute: React.FC<OptionalAuthRouteProps> = ({ 
  children, 
  requireAuthFor = [] 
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

  // Clone children and pass auth state as props
  const childrenWithAuth = React.Children.map(children, (child) => {
    if (React.isValidElement(child)) {
      return React.cloneElement(child, { 
        user, 
        isAuthenticated: !!user,
        loading 
      });
    }
    return child;
  });

  return <>{childrenWithAuth}</>;
};

export default OptionalAuthRoute;
