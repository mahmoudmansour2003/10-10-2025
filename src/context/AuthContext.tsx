import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiService, User, LoginRequest } from '@/services/api';
import { toast } from 'sonner';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (credentials: LoginRequest) => Promise<boolean>;
  register: (userData: User) => Promise<boolean>;
  logout: () => void;
  updateUser: (userData: User) => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is stored in localStorage or sessionStorage
    const storedUser = localStorage.getItem('horizon_user') || sessionStorage.getItem('horizon_user');
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        
        // Check if the stored user has an expiration date
        if (userData.expiresAt) {
          const expirationDate = new Date(userData.expiresAt);
          const now = new Date();
          
          if (now > expirationDate) {
            // Token expired, remove it
            localStorage.removeItem('horizon_user');
            sessionStorage.removeItem('horizon_user');
            setUser(null);
          } else {
            setUser(userData);
          }
        } else {
          // No expiration date, use the user data as is
          setUser(userData);
        }
      } catch (error) {
        console.error('Error parsing stored user:', error);
        localStorage.removeItem('horizon_user');
        sessionStorage.removeItem('horizon_user');
      }
    }
    setLoading(false);
  }, []);

  const login = async (credentials: LoginRequest): Promise<boolean> => {
    try {
      setLoading(true);
      const response = await apiService.loginUser(credentials);
      // Support both { user } and direct user payloads
      const loggedInUser = (response as any).user || (response as any);
      if (loggedInUser && loggedInUser.email) {
        setUser(loggedInUser);
        
        // Store user data based on remember me preference
        if (credentials.rememberMe) {
          // Store for 30 days
          const expirationDate = new Date();
          expirationDate.setDate(expirationDate.getDate() + 30);
          const userData = {
            ...loggedInUser,
            expiresAt: expirationDate.toISOString()
          };
          localStorage.setItem('horizon_user', JSON.stringify(userData));
        } else {
          // Store for session only (will be cleared when browser closes)
          sessionStorage.setItem('horizon_user', JSON.stringify(loggedInUser));
        }
        
        toast.success('Login successful!');
        return true;
      } else {
        toast.error(response.error || 'Login failed');
        return false;
      }
    } catch (error) {
      console.error('Login error:', error);
      toast.error('Login failed. Please check your credentials.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData: User): Promise<boolean> => {
    try {
      setLoading(true);
      const response = await apiService.registerUser(userData);
      
      if ((response as any).message || (response as any).success) {
        // Registration successful, but user needs to verify email
        if ((response as any).emailSent) {
          toast.success('Registration successful! Please check your email to verify your account.');
        } else {
          toast.success('Registration successful! Email verification is disabled in development.');
          // For development mode, we might want to auto-login
          // This would require the backend to return user data in development mode
        }
        return true;
      } else {
        toast.error((response as any).error || 'Registration failed');
        return false;
      }
    } catch (error) {
      console.error('Registration error:', error);
      toast.error('Registration failed. Please try again.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('horizon_user');
    sessionStorage.removeItem('horizon_user');
    toast.success('Logged out successfully');
  };

  const updateUser = (userData: User) => {
    setUser(userData);
    // Update both storage locations to maintain consistency
    localStorage.setItem('horizon_user', JSON.stringify(userData));
    sessionStorage.setItem('horizon_user', JSON.stringify(userData));
  };

  const value: AuthContextType = {
    user,
    loading,
    login,
    register,
    logout,
    updateUser,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}; 