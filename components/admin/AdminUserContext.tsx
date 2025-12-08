'use client';

import { authService } from '@/lib/services';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

// Types based on User Service API
type User = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  role_id?: string;
  role?: string;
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
      }
      setAccessToken(token);
    } catch (error) {
      // Silent error
    }
  };

  const refreshNotifications = async () => {
    try {
      // Fetch notifications from backend
      // Using stock notifications endpoint: POST /products/{productId}/notify
      // For general notifications, we'll need a dedicated endpoint
      // For now, fetch from a generic notifications endpoint if it exists
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://68.183.45.149:5000'}/notifications`, {
        headers: {
          'Authorization': `Bearer ${authService.getToken()}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        const notificationsData = data.data || data;

        // Transform backend data to match our Notification interface
        const transformedNotifications: Notification[] = notificationsData.map((notif: any) => ({
          id: notif.id,
          title: notif.title || 'Notification',
          message: notif.message || notif.content || '',
          type: notif.type || 'info',
          read: notif.read || false,
          createdAt: notif.createdAt || new Date().toISOString()
        }));

        setNotifications(transformedNotifications);
        const unread = transformedNotifications.filter(n => !n.read).length;
        setUnreadCount(unread);
      } else {
        // If endpoint doesn't exist, set empty array
        setNotifications([]);
        setUnreadCount(0);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
      // Set empty array on error
      setNotifications([]);
      setUnreadCount(0);
    }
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
        }
        setAccessToken(token);
      } catch (error) {
        // Silent error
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
