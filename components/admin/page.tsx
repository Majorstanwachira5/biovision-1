'use client';

import AddProductSection from '@/components/AddProductSection';
import UnifiedAdminLayout from '@/components/admin/layouts/UnifiedAdminLayout';

export default function AddProductPage() {
  return (
    <UnifiedAdminLayout
      title="Add New Product"
      description="Fill in the details below to add a new product to the catalog."
    >
      {/* 
        This wrapper ensures proper padding and scrolling behavior for the form.
        'py-8' adds vertical padding, and 'px-4' adds horizontal padding.
      */}
      <div className="py-8 px-4">
        <AddProductSection />
      </div>
    </UnifiedAdminLayout>
  );
}