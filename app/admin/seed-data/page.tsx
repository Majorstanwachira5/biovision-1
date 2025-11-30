'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Database, 
  Upload, 
  CheckCircle, 
  XCircle, 
  Loader2,
  Users,
  Building2,
  FileText,
  Calendar,
  Mail,
  Package,
  BarChart3
} from 'lucide-react';
import { seedDataService } from '@/lib/services/seedDataService';
import { seedData } from '@/lib/data/seedData';

export default function SeedDataPage() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [backendHealth, setBackendHealth] = useState<any>(null);

  const checkHealth = async () => {
    setLoading(true);
    const health = await seedDataService.checkBackendHealth();
    setBackendHealth(health);
    setLoading(false);
  };

  const pushAllData = async () => {
    setLoading(true);
    setResults(null);
    const result = await seedDataService.pushAllData();
    setResults(result);
    setLoading(false);
  };

  const pushSpecificData = async (type: string) => {
    setLoading(true);
    let result;
    
    switch (type) {
      case 'users':
        result = await seedDataService.pushUsers();
        break;
      case 'outlets':
        result = await seedDataService.pushOutlets();
        break;
      case 'surveys':
        result = await seedDataService.pushSurveys();
        break;
      case 'events':
        result = await seedDataService.pushEvents();
        break;
      case 'newsletters':
        result = await seedDataService.pushNewsletters();
        break;
      case 'content':
        result = await seedDataService.pushContent();
        break;
      case 'products':
        result = await seedDataService.pushProducts();
        break;
    }
    
    setResults({ [type]: result });
    setLoading(false);
  };

  const dataTypes = [
    { key: 'users', label: 'Users', icon: Users, count: seedData.users.length, color: 'bg-blue-500' },
    { key: 'outlets', label: 'Outlets', icon: Building2, count: seedData.outlets.length, color: 'bg-green-500' },
    { key: 'surveys', label: 'Surveys', icon: FileText, count: seedData.surveys.length, color: 'bg-purple-500' },
    { key: 'events', label: 'Events', icon: Calendar, count: seedData.events.length, color: 'bg-orange-500' },
    { key: 'newsletters', label: 'Newsletters', icon: Mail, count: seedData.newsletters.length, color: 'bg-pink-500' },
    { key: 'content', label: 'Content', icon: BarChart3, count: seedData.content.length, color: 'bg-indigo-500' },
    { key: 'products', label: 'Products', icon: Package, count: seedData.products.length, color: 'bg-yellow-500' },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Seed Data Management</h1>
          <p className="text-gray-600 mt-1">Push seed data to backend ({process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'})</p>
        </div>
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            onClick={checkHealth}
            disabled={loading}
          >
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Database className="w-4 h-4 mr-2" />}
            Check Backend
          </Button>
          <Button 
            onClick={pushAllData}
            disabled={loading}
            className="bg-green-600 hover:bg-green-700"
          >
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
            Push All Data
          </Button>
        </div>
      </div>

      {backendHealth && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              {backendHealth.success ? (
                <CheckCircle className="w-6 h-6 text-green-600" />
              ) : (
                <XCircle className="w-6 h-6 text-red-600" />
              )}
              <div>
                <p className="font-medium">
                  Backend Status: {backendHealth.success ? 'Healthy' : 'Unhealthy'}
                </p>
                <p className="text-sm text-gray-600">{backendHealth.message}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {dataTypes.map((dataType) => {
          const Icon = dataType.icon;
          const result = results?.[dataType.key];
          
          return (
            <Card key={dataType.key} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-lg ${dataType.color} text-white`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{dataType.label}</CardTitle>
                      <p className="text-sm text-gray-600">{dataType.count} records</p>
                    </div>
                  </div>
                  {result && (
                    <Badge variant={result.success ? "default" : "destructive"}>
                      {result.success ? "Success" : "Failed"}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              
              <CardContent className="pt-0">
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="w-full"
                  onClick={() => pushSpecificData(dataType.key)}
                  disabled={loading}
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4 mr-2" />
                  )}
                  Push {dataType.label}
                </Button>
                
                {result && (
                  <div className="mt-2 text-xs">
                    {result.success ? (
                      <p className="text-green-600">✓ Successfully pushed</p>
                    ) : (
                      <p className="text-red-600">✗ {result.error}</p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {results && results.summary && (
        <Card>
          <CardHeader>
            <CardTitle>Push Results Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-gray-900">{results.summary.total}</p>
                <p className="text-sm text-gray-600">Total Operations</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-green-600">{results.summary.successful}</p>
                <p className="text-sm text-gray-600">Successful</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-red-600">{results.summary.failed}</p>
                <p className="text-sm text-gray-600">Failed</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}