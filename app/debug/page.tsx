'use client';

import { useState } from 'react';
import { biovisionApi, authService } from '@/lib/api-config';

export default function DebugPage() {
  const [results, setResults] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const log = (message: string) => {
    setResults(prev => prev + '\n' + message);
    console.log(message);
  };

  const runDebugTest = async () => {
    setLoading(true);
    setResults('🔧 Debug Test Starting...\n');
    
    try {
      // Check authentication
      log('\n1️⃣ Checking authentication...');
      const isAuth = authService.isAuthenticated();
      const currentUser = authService.getCurrentUser();
      const currentToken = authService.getToken();
      
      log(`   Authenticated: ${isAuth}`);
      log(`   Current User: ${currentUser ? `${currentUser.first_name} ${currentUser.last_name}` : 'None'}`);
      log(`   Token: ${currentToken ? 'Present' : 'Missing'}`);
      
      if (currentToken) {
        // Decode token to check expiry
        try {
          const parts = currentToken.split('.');
          const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
          const isExpired = payload.exp < Math.floor(Date.now() / 1000);
          log(`   Token Expires: ${new Date(payload.exp * 1000).toLocaleString()}`);
          log(`   Token Expired: ${isExpired}`);
        } catch {
          log('   Token decode failed');
        }
      }
      
      // Test Users API call
      log('\n2️⃣ Testing Users API...');
      try {
        const usersResult = await biovisionApi.getUsers();
        log(`   ✅ Users API Success: ${usersResult.data?.length || 0} users`);
        
        if (usersResult.data && usersResult.data.length > 0) {
          usersResult.data.slice(0, 2).forEach((user: any, index: number) => {
            log(`      ${index + 1}. ${user.first_name || user.firstName} ${user.last_name || user.lastName} (${user.email})`);
          });
        }
      } catch (error: any) {
        log(`   ❌ Users API Failed: ${error.message}`);
      }
      
      // Test other APIs
      log('\n3️⃣ Testing other APIs...');
      const apis = [
        { name: 'Products', call: () => biovisionApi.getProducts() },
        { name: 'Outlets', call: () => biovisionApi.getOutlets() },
        { name: 'Events', call: () => biovisionApi.getEvents() },
        { name: 'Surveys', call: () => biovisionApi.getSurveys() },
      ];
      
      for (const api of apis) {
        try {
          const result = await api.call();
          log(`   ✅ ${api.name}: ${result.data?.length || 0} items`);
        } catch (error: any) {
          log(`   ❌ ${api.name}: ${error.message}`);
        }
      }
      
      // Check localStorage
      log('\n4️⃣ Checking localStorage...');
      const storageKeys = ['token', 'admin-token', 'user_info', 'admin-user'];
      storageKeys.forEach(key => {
        const value = localStorage.getItem(key);
        log(`   ${key}: ${value ? 'Present' : 'Missing'}`);
      });
      
      log('\n✅ Debug test complete!');
      
    } catch (error: any) {
      log(`\n💥 Debug test error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const clearAuth = () => {
    localStorage.clear();
    setResults(prev => prev + '\n🧹 Cleared all localStorage data');
  };

  const relogin = async () => {
    setLoading(true);
    try {
      log('\n🔐 Attempting re-login...');
      const result = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'rehemafunani@gmail.com',
          password: 'password'
        }),
      });
      
      if (result.ok) {
        const data = await result.json();
        localStorage.setItem('token', data.token);
        localStorage.setItem('user_info', JSON.stringify(data.user));
        log('   ✅ Re-login successful');
      } else {
        log('   ❌ Re-login failed');
      }
    } catch (error: any) {
      log(`   💥 Re-login error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">🔧 Authentication & API Debug</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <button
            onClick={runDebugTest}
            disabled={loading}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Testing...' : 'Run Debug Test'}
          </button>
          
          <button
            onClick={clearAuth}
            className="bg-yellow-600 text-white px-4 py-2 rounded hover:bg-yellow-700"
          >
            Clear Storage
          </button>
          
          <button
            onClick={relogin}
            disabled={loading}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50"
          >
            Re-login
          </button>
          
          <button
            onClick={() => window.location.href = '/admin'}
            className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700"
          >
            Go to Dashboard
          </button>
        </div>
        
        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <h2 className="text-lg font-semibold mb-4">Debug Results</h2>
          <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto h-96 whitespace-pre-wrap">
            {results || 'Click "Run Debug Test" to start...'}
          </pre>
        </div>
      </div>
    </div>
  );
}