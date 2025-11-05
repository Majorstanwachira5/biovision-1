"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function NewslettersRedirect() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to the correct newsletter page (singular)
    router.push("/admin/newsletter");
  }, [router]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-4"></div>
        <p className="text-sm text-gray-600">Redirecting to Newsletter Management...</p>
      </div>
    </div>
  );
}