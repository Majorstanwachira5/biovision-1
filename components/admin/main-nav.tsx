'use client';

import { Bell } from 'lucide-react'
import React, { useState } from 'react'
import { useAdminUser } from '@/components/admin/AdminUserContext';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/admin/ui/popover';
import NotificationPanel from '@/components/admin/notifications/NotificationPanel';

const MainNav = () => {
  const { user, unreadCount } = useAdminUser();
  const [notificationOpen, setNotificationOpen] = useState(false);
  
  return (
    <>
            {/* Header */}
        <header className="w-full h-[60px] bg-white flex items-center justify-end px-6 py-3 border-b border-gray-200">
          {/* Right side - Notifications and User */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              {/* Notification Bell */}
              <Popover open={notificationOpen} onOpenChange={setNotificationOpen}>
                <PopoverTrigger asChild>
                  <button className="relative cursor-pointer p-2 hover:bg-gray-50 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-green-500/20">
                    <Bell className="w-[18px] h-[21px] text-app-text-secondary" />
                    {unreadCount > 0 && (
                      <div className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-red-500 text-white rounded-full flex items-center justify-center text-xs font-medium">
                        {unreadCount > 99 ? '99+' : unreadCount}
                      </div>
                    )}
                  </button>
                </PopoverTrigger>
                <PopoverContent 
                  align="end" 
                  sideOffset={8}
                  className="w-auto p-0 border-0 shadow-none"
                >
                  <NotificationPanel />
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </header>
        </>
  
  )
}

export default MainNav