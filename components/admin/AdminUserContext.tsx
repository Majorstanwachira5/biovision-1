'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authService } from '@/lib/api-config';

// Types based on User Service API
type User = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  role_id: string;
  account_status: string;
  is_verified: boolean;
  last_login: string;
};

type Notification = {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  read: boolean;
  createdAt: string;
};

interface AdminUserContextType {
  user: User | null;
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  accessToken: string | null;
  refreshUser: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
  markNotificationAsRead: (notificationId: string) => Promise<void>;
  markAllNotificationsAsRead: () => Promise<void>;
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt'>) => void;
  logout: () => Promise<void>;
}

const AdminUserContext = createContext<AdminUserContextType | undefined>(undefined);

export function useAdminUser() {
  const context = useContext(AdminUserContext);
  if (context === undefined) {
    throw new Error('useAdminUser must be used within an AdminUserProvider');
  }
  return context;
}

interface AdminUserProviderProps {
  children: ReactNode;
}

export function AdminUserProvider({ children }: AdminUserProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  const refreshUser = async () => {
    try {
      const userData = authService.getCurrentUser();
      const token = authService.getToken();
      if (userData) {
        setUser(userData as any);
        console.log('[ADMIN-CONTEXT] User refreshed:', {
          email: userData.email,
          roleId: userData.role_id,
          status: userData.account_status
        });
      }
      setAccessToken(token);
    } catch (error) {
      console.error('Failed to refresh user data:', error);
    }
  };

  const refreshNotifications = async () => {
    // Enhanced mock notifications with system updates and various types
    const now = new Date();
    const notifications: Notification[] = [
      {
        id: '1',
        title: 'System Update Available',
        message: 'A new system update (v2.1.3) is available. This update includes security improvements and bug fixes.',
        type: 'info',
        read: false,
        createdAt: new Date(now.getTime() - 5 * 60000).toISOString() // 5 minutes ago
      },
      {
        id: '2',
        title: 'Database Backup Completed',
        message: 'Automated daily database backup completed successfully at 3:00 AM.',
        type: 'success',
        read: false,
        createdAt: new Date(now.getTime() - 2 * 60 * 60000).toISOString() // 2 hours ago
      },
      {
        id: '3',
        title: 'High Memory Usage Alert',
        message: 'Server memory usage is at 85%. Consider reviewing running processes.',
        type: 'warning',
        read: true,
        createdAt: new Date(now.getTime() - 6 * 60 * 60000).toISOString() // 6 hours ago
      },
      {
        id: '4',
        title: 'Welcome to BioVision Admin',
        message: 'Welcome to your admin dashboard. You now have access to all administrative features.',
        type: 'info',
        read: true,
        createdAt: new Date(now.getTime() - 24 * 60 * 60000).toISOString() // 1 day ago
      }
    ];
    
    setNotifications(notifications);
    const unread = notifications.filter(n => !n.read).length;
    setUnreadCount(unread);
  };

  const markNotificationAsRead = async (notificationId: string) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === notificationId ? { ...notif, read: true } : notif
      )
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const markAllNotificationsAsRead = async () => {
    setNotifications(prev => 
      prev.map(notif => ({ ...notif, read: true }))
    );
    setUnreadCount(0);
  };

  const addNotification = (notification: Omit<Notification, 'id' | 'createdAt'>) => {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    };
    
    setNotifications(prev => [newNotification, ...prev]);
    if (!newNotification.read) {
      setUnreadCount(prev => prev + 1);
    }
  };

  const logout = async () => {
    authService.clearAuth();
    setUser(null);
    setAccessToken(null);
    setNotifications([]);
    setUnreadCount(0);
    
    if (typeof window !== 'undefined') {
      window.location.href = '/auth/signin';
    }
  };

  // Initialize user data
  useEffect(() => {
    const initializeUser = async () => {
      setIsLoading(true);
      try {
        const userData = authService.getCurrentUser();
        const token = authService.getToken();
        if (userData) {
          setUser(userData as any);
          console.log('[ADMIN-CONTEXT] User initialized:', {
            email: userData.email,
            roleId: userData.role_id,
            status: userData.account_status,
            hasToken: !!token
          });
        }
        setAccessToken(token);
      } catch (error) {
        console.error('Failed to initialize user:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeUser();
  }, []);

  // Load notifications when user is available
  useEffect(() => {
    if (user) {
      refreshNotifications();
    }
  }, [user]);

  // Simulate periodic system notifications
  useEffect(() => {
    if (!user) return;
    
    const systemNotifications = [
      {
        title: 'System Performance Check',
        message: 'Daily system performance check completed. All systems operating normally.',
        type: 'success' as const
      },
      {
        title: 'Security Scan Complete',
        message: 'Weekly security scan completed. No threats detected.',
        type: 'success' as const
      },
      {
        title: 'Backup Reminder',
        message: 'Remember to verify your backup settings are configured correctly.',
        type: 'info' as const
      },
      {
        title: 'System Maintenance Scheduled',
        message: 'Scheduled maintenance window: Sunday 2:00 AM - 4:00 AM EST.',
        type: 'warning' as const
      }
    ];
    
    // Add a random system notification every 30 seconds (for demo purposes)
    const interval = setInterval(() => {
      const randomNotification = systemNotifications[Math.floor(Math.random() * systemNotifications.length)];
      addNotification({
        ...randomNotification,
        read: false
      });
    }, 30000); // 30 seconds
    
    return () => clearInterval(interval);
  }, [user]);

  const contextValue: AdminUserContextType = {
    user,
    notifications,
    unreadCount,
    isLoading,
    accessToken,
    refreshUser,
    refreshNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    addNotification,
    logout,
  };

  return (
    <AdminUserContext.Provider value={contextValue}>
      {children}
    </AdminUserContext.Provider>
  );
}