import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { toast } from 'sonner';
import { apiService, Notification } from '@/services/api';
import { useAuth } from './AuthContext';

// Remove duplicate interface since it's imported from api.ts

interface NotificationContextType {
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  clearAllNotifications: () => void;
  refreshNotifications: () => void;
  unreadCount: number;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const { user } = useAuth();

  // Load notifications when user changes
  useEffect(() => {
    if (user?.id) {
      loadNotifications();
    } else {
      setNotifications([]);
    }
  }, [user?.id]);

  const loadNotifications = useCallback(async () => {
    if (!user?.id) return;
    
    try {
      const userNotifications = await apiService.getUserNotifications(user.id);
      setNotifications(userNotifications);
    } catch (error) {
      console.error('Failed to load notifications:', error);
    }
  }, [user?.id]);

  const addNotification = useCallback((notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    const newNotification: Notification = {
      ...notification,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date(),
      read: false,
    };

    setNotifications(prev => [newNotification, ...prev]);

    // Save to local storage if user is available
    if (user?.id) {
      const updatedNotifications = [newNotification, ...notifications];
      // Use the API service to save locally
      (apiService as any).saveLocalNotifications(user.id, updatedNotifications);
    }

    // Show toast notification
    switch (notification.type) {
      case 'success':
        toast.success(notification.title, {
          description: notification.message,
        });
        break;
      case 'error':
        toast.error(notification.title, {
          description: notification.message,
        });
        break;
      case 'warning':
        toast.warning(notification.title, {
          description: notification.message,
        });
        break;
      case 'info':
      default:
        toast.info(notification.title, {
          description: notification.message,
        });
        break;
    }
  }, [notifications, user?.id]);

  const markAsRead = useCallback(async (id: string) => {
    if (!user?.id) return;
    
    if (id === 'all') {
      try {
        await apiService.markAllNotificationsAsRead(user.id);
        setNotifications(prev =>
          prev.map(notification => ({ ...notification, read: true }))
        );
      } catch (error) {
        console.error('Failed to mark all notifications as read:', error);
        // Still update locally on error
        setNotifications(prev =>
          prev.map(notification => ({ ...notification, read: true }))
        );
      }
    } else {
      try {
        await apiService.markNotificationAsRead(user.id, id);
        setNotifications(prev =>
          prev.map(notification =>
            notification.id === id ? { ...notification, read: true } : notification
          )
        );
      } catch (error) {
        console.error('Failed to mark notification as read:', error);
        // Still update locally on error
        setNotifications(prev =>
          prev.map(notification =>
            notification.id === id ? { ...notification, read: true } : notification
          )
        );
      }
    }
  }, [user?.id]);

  const markAllAsRead = useCallback(async () => {
    if (!user?.id) return;
    
    try {
      await apiService.markAllNotificationsAsRead(user.id);
      setNotifications(prev =>
        prev.map(notification => ({ ...notification, read: true }))
      );
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
      // Still update locally on error
      setNotifications(prev =>
        prev.map(notification => ({ ...notification, read: true }))
      );
    }
  }, [user?.id]);

  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  }, []);

  const clearAllNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const refreshNotifications = useCallback(() => {
    if (user?.id) {
      loadNotifications();
    }
  }, [user?.id, loadNotifications]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const value: NotificationContextType = {
    notifications,
    addNotification,
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearAllNotifications,
    refreshNotifications,
    unreadCount,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

