'use client';

import { SidebarShell } from "@/components/admin/shared/SidebarShell";
import AuthGuard from "@/components/auth/AuthGuard";
import { AdminUserProvider } from "@/components/admin/AdminUserContext";
import { ToastProvider } from "@/components/admin/shared/Toast";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { usePathname } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Prevent SSR hydration issues
  if (!mounted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  const isDashboardPage = pathname === '/admin/dashboard';
  const isLoginPage = pathname === '/admin/login';

  // For dashboard page only, don't use the sidebar layout
  // For dashboard page only, don't use the sidebar layout
  // if (isDashboardPage) {
  //   return (
  //     <ErrorBoundary>
  //       <AuthGuard requireAdmin={true}>
  //         <AdminUserProvider>
  //           <ToastProvider>
  //             {children}
  //           </ToastProvider>
  //         </AdminUserProvider>
  //       </AuthGuard>
  //     </ErrorBoundary>
  //   );
  // }

  if (isLoginPage) {
    // Don't apply AuthGuard to login page
    return (
      <ErrorBoundary>
        <div>
          {children}
        </div>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <AuthGuard requireAdmin={true}>
        <AdminUserProvider>
          <ToastProvider>
            <div className="h-screen w-full overflow-hidden">
              <SidebarShell>{children}</SidebarShell>
            </div>
          </ToastProvider>
        </AdminUserProvider>
      </AuthGuard>
    </ErrorBoundary>
  );
}
