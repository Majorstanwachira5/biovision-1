"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to admin dashboard by default
    router.push('/admin');
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-admin-primary">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-4">Biovision Admin Dashboard</h1>
        <p className="text-gray-600">Redirecting to admin panel...</p>
      </div>
    </div>
  );
}
