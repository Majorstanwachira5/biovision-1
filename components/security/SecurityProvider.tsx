'use client';

import React, { useEffect } from 'react';
import { initDevToolsProtection, showConsoleWarning } from '@/lib/security/devtools-protection';

interface SecurityProviderProps {
  children: React.ReactNode;
}

export default function SecurityProvider({ children }: SecurityProviderProps) {
  useEffect(() => {
    // Only run in production or when explicitly enabled
    const shouldProtect = process.env.NODE_ENV === 'production' || 
                         process.env.NEXT_PUBLIC_ENABLE_PROTECTION === 'true';
    
    if (shouldProtect) {
      // Initialize protection
      initDevToolsProtection();
      
      // Show console warning
      showConsoleWarning();
      
      // Additional console protection
      if (typeof console !== 'undefined') {
        // Override console methods to show warnings
        const originalLog = console.log;
        const originalInfo = console.info;
        const originalWarn = console.warn;
        const originalError = console.error;
        
        console.log = (...args) => {
          showConsoleWarning();
          originalLog.apply(console, args);
        };
        
        console.info = (...args) => {
          showConsoleWarning();
          originalInfo.apply(console, args);
        };
        
        console.warn = (...args) => {
          showConsoleWarning();
          originalWarn.apply(console, args);
        };
        
        console.error = (...args) => {
          showConsoleWarning();
          originalError.apply(console, args);
        };
      }
    }
    
    // Add meta tags for additional security
    const addSecurityMetas = () => {
      // Prevent indexing of sensitive content
      const noIndex = document.createElement('meta');
      noIndex.name = 'robots';
      noIndex.content = 'noindex, nofollow, noarchive, nosnippet';
      document.head.appendChild(noIndex);
      
      // Referrer policy
      const referrer = document.createElement('meta');
      referrer.name = 'referrer';
      referrer.content = 'strict-origin-when-cross-origin';
      document.head.appendChild(referrer);
    };
    
    addSecurityMetas();
    
    // Additional protection for copy operations
    document.addEventListener('copy', (e) => {
      if (shouldProtect) {
        e.clipboardData?.setData('text/plain', 'Content protected by BioVision Security');
        e.preventDefault();
      }
    });
    
    // Protect against print
    window.addEventListener('beforeprint', (e) => {
      if (shouldProtect) {
        alert('Printing is not allowed for security reasons.');
        e.preventDefault();
      }
    });
    
  }, []);

  return <>{children}</>;
}