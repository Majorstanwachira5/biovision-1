"use client";

import { useState, useEffect } from 'react';
import { useAdminUser } from '@/components/admin/AdminUserContext';
import { USER_ROLES } from '@/lib/roles-permissions';
import dashboardLayouts from '@/app/data/dashboard-layouts.json';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast }s from 'sonner';

const ALL_WIDGETS = [
  "StatsGrid",
  "RoleBasedNavigation",
  "AnalyticsSection",
  "ResourceManagement",
  "AllResourcesSection",
];

export default function CustomizeDashboardPage() {
  const { user } = useAdminUser();
  const [layouts, setLayouts] = useState(dashboardLayouts);
  const [selectedRole, setSelectedRole] = useState('admin');
  const [selectedWidgets, setSelectedWidgets] = useState<string[]>([]);

  useEffect(() => {
    // @ts-ignore
    setSelectedWidgets(layouts[selectedRole]?.widgets || []);
  }, [selectedRole, layouts]);

  if (!user || (user.role_id !== 'super_admin' && user.role_id !== 'admin')) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold">Permission Denied</h1>
        <p>You do not have permission to access this page.</p>
      </div>
    );
  }

  const handleWidgetToggle = (widget: string) => {
    const newWidgets = selectedWidgets.includes(widget)
      ? selectedWidgets.filter((w) => w !== widget)
      : [...selectedWidgets, widget];
    setSelectedWidgets(newWidgets);
  };

  const handleSave = () => {
    const newLayouts = {
      ...layouts,
      [selectedRole]: {
        widgets: selectedWidgets,
      },
    };
    // @ts-ignore
    setLayouts(newLayouts);
    
    // In a real application, this would be an API call to save the updated layouts.
    // For this UI-focused implementation, we'll just log it and show a toast.
    console.log("Saving new layout:", JSON.stringify(newLayouts, null, 2));
    toast.success(`Dashboard layout for ${selectedRole} saved!`, {
      description: 'Changes will be reflected for users on their next page load.',
    });
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Customize Dashboard Layouts</h1>
      
      <div className="mb-6">
        <label htmlFor="role-select" className="block text-sm font-medium text-gray-700 mb-2">
          Select a role to customize:
        </label>
        <Select value={selectedRole} onValueChange={setSelectedRole}>
          <SelectTrigger className="w-[280px]">
            <SelectValue placeholder="Select a role" />
          </SelectTrigger>
          <SelectContent>
            {USER_ROLES.map((role) => (
              <SelectItem key={role.id} value={role.id}>
                {role.displayName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Available Widgets</h2>
        {ALL_WIDGETS.map((widget) => (
          <div key={widget} className="flex items-center space-x-2">
            <Checkbox
              id={widget}
              checked={selectedWidgets.includes(widget)}
              onCheckedChange={() => handleWidgetToggle(widget)}
            />
            <label
              htmlFor={widget}
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              {widget}
            </label>
          </div>
        ))}
      </div>

      <Button onClick={handleSave} className="mt-6">
        Save Layout
      </Button>
    </div>
  );
}
