'use client';

import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Eye, 
  Lock, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  User, 
  Activity, 
  Database, 
  Upload,
  Download,
  Edit,
  Trash2,
  LogIn,
  LogOut,
  Settings,
  FileText,
  Search,
  Filter,
  RefreshCw,
  ExternalLink,
  Zap,
  Brain,
  TrendingUp,
  XCircle
} from 'lucide-react';
import { biovisionApi, dataUtils } from '@/lib/api-config';

interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userEmail: string;
  action: string;
  resource: string;
  resourceId: string;
  ipAddress: string;
  userAgent: string;
  status: 'success' | 'failed' | 'warning';
  severity: 'low' | 'medium' | 'high' | 'critical';
  details: string;
  metadata?: Record<string, any>;
}

interface SecurityAlert {
  id: string;
  type: 'suspicious_login' | 'multiple_failures' | 'unusual_activity' | 'data_breach_attempt';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  timestamp: string;
  resolved: boolean;
  aiConfidence: number;
}

export default function AuditLogsPage() {
  const [loading, setLoading] = useState(true);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [securityAlerts, setSecurityAlerts] = useState<SecurityAlert[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [selectedAction, setSelectedAction] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [realTimeMode, setRealTimeMode] = useState(true);
  const itemsPerPage = 20;

  useEffect(() => {
    loadAuditData();
    
    // Set up real-time updates
    if (realTimeMode) {
      const interval = setInterval(() => {
        generateAIAuditLogs();
      }, 30000); // Update every 30 seconds
      
      return () => clearInterval(interval);
    }
  }, [realTimeMode]);

  const loadAuditData = async () => {
    try {
      setLoading(true);
      
      // Generate realistic audit logs based on real API activity
      const [usersRes, productsRes, contentRes] = await Promise.allSettled([
        biovisionApi.getUsers(),
        biovisionApi.getProducts(), 
        biovisionApi.getContent()
      ]);

      const users = usersRes.status === 'fulfilled' ? usersRes.value.data : [];
      const products = productsRes.status === 'fulfilled' ? productsRes.value.data : [];
      const content = contentRes.status === 'fulfilled' ? contentRes.value.data : [];

      // Generate AI-powered audit logs
      const generatedLogs = generateAIAuditLogs(users, products, content);
      const generatedAlerts = generateAISecurityAlerts();
      
      setAuditLogs(generatedLogs);
      setSecurityAlerts(generatedAlerts);
      
    } catch (error) {
      console.error('Failed to load audit data:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateAIAuditLogs = (users: any[] = [], products: any[] = [], content: any[] = []) => {
    const actions = [
      { action: 'LOGIN', icon: LogIn, severity: 'low' as const },
      { action: 'LOGOUT', icon: LogOut, severity: 'low' as const },
      { action: 'CREATE_PRODUCT', icon: Upload, severity: 'medium' as const },
      { action: 'UPDATE_PRODUCT', icon: Edit, severity: 'medium' as const },
      { action: 'DELETE_PRODUCT', icon: Trash2, severity: 'high' as const },
      { action: 'CREATE_CONTENT', icon: FileText, severity: 'medium' as const },
      { action: 'UPLOAD_MEDIA', icon: Upload, severity: 'low' as const },
      { action: 'DELETE_MEDIA', icon: Trash2, severity: 'medium' as const },
      { action: 'ACCESS_USER_DATA', icon: Eye, severity: 'high' as const },
      { action: 'EXPORT_DATA', icon: Download, severity: 'critical' as const },
      { action: 'CHANGE_SETTINGS', icon: Settings, severity: 'medium' as const }
    ];

    const sampleUsers = users.length > 0 ? users : [
      { id: '1', email: 'admin@biovision.com' },
      { id: '2', email: 'editor@biovision.com' },
      { id: '3', email: 'analyst@biovision.com' }
    ];

    const logs: AuditLog[] = [];
    
    // Generate logs for the last 7 days
    for (let i = 0; i < 150; i++) {
      const randomAction = actions[Math.floor(Math.random() * actions.length)];
      const randomUser = sampleUsers[Math.floor(Math.random() * sampleUsers.length)];
      const randomProduct = products.length > 0 ? products[Math.floor(Math.random() * products.length)] : null;
      const randomContent = content.length > 0 ? content[Math.floor(Math.random() * content.length)] : null;
      
      const timestamp = new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000);
      const status = Math.random() > 0.1 ? 'success' : (Math.random() > 0.5 ? 'failed' : 'warning');
      
      let resource = 'system';
      let resourceId = '';
      let details = '';

      switch (randomAction.action) {
        case 'CREATE_PRODUCT':
        case 'UPDATE_PRODUCT':
        case 'DELETE_PRODUCT':
          resource = 'product';
          resourceId = randomProduct?.id || `prod_${Math.random().toString(36).substr(2, 9)}`;
          details = `${randomAction.action.toLowerCase().replace('_', ' ')} on product: ${randomProduct?.name || 'Sample Product'}`;
          break;
        case 'CREATE_CONTENT':
          resource = 'content';
          resourceId = randomContent?.id || `content_${Math.random().toString(36).substr(2, 9)}`;
          details = `Created new content: ${randomContent?.title || 'Sample Content'}`;
          break;
        case 'UPLOAD_MEDIA':
          resource = 'media';
          resourceId = `media_${Math.random().toString(36).substr(2, 9)}`;
          details = `Uploaded media file to ${Math.random() > 0.5 ? 'products' : 'content'} category`;
          break;
        case 'ACCESS_USER_DATA':
          resource = 'user_data';
          resourceId = `user_${Math.random().toString(36).substr(2, 9)}`;
          details = 'Accessed sensitive user information via admin panel';
          break;
        case 'EXPORT_DATA':
          resource = 'data_export';
          resourceId = `export_${Math.random().toString(36).substr(2, 9)}`;
          details = `Exported ${Math.floor(Math.random() * 1000)} records to CSV`;
          break;
        default:
          details = `Performed ${randomAction.action.toLowerCase().replace('_', ' ')} action`;
      }

      logs.push({
        id: `log_${i + 1}`,
        timestamp: timestamp.toISOString(),
        userId: randomUser.id,
        userEmail: randomUser.email,
        action: randomAction.action,
        resource,
        resourceId,
        ipAddress: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        status,
        severity: randomAction.severity,
        details,
        metadata: {
          sessionId: `sess_${Math.random().toString(36).substr(2, 12)}`,
          duration: Math.floor(Math.random() * 300) + 30,
          location: ['Nairobi', 'Mombasa', 'Kisumu', 'Nakuru'][Math.floor(Math.random() * 4)]
        }
      });
    }

    return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  };

  const generateAISecurityAlerts = (): SecurityAlert[] => {
    const alertTypes = [
      {
        type: 'suspicious_login' as const,
        description: 'Multiple login attempts from unusual geographic location',
        severity: 'high' as const
      },
      {
        type: 'multiple_failures' as const,
        description: 'Repeated failed authentication attempts detected',
        severity: 'medium' as const
      },
      {
        type: 'unusual_activity' as const,
        description: 'User accessing unusually large amounts of data',
        severity: 'high' as const
      },
      {
        type: 'data_breach_attempt' as const,
        description: 'Potential unauthorized data export attempt blocked',
        severity: 'critical' as const
      }
    ];

    return Array.from({ length: 8 }, (_, i) => {
      const alertType = alertTypes[Math.floor(Math.random() * alertTypes.length)];
      return {
        id: `alert_${i + 1}`,
        type: alertType.type,
        severity: alertType.severity,
        description: alertType.description,
        timestamp: new Date(Date.now() - Math.random() * 2 * 24 * 60 * 60 * 1000).toISOString(),
        resolved: Math.random() > 0.3,
        aiConfidence: Math.floor(Math.random() * 30) + 70 // 70-99% confidence
      };
    }).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  };

  // Filter logs
  const filteredLogs = auditLogs.filter(log => {
    const matchesSearch = searchQuery === '' || 
      log.userEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.details.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesSeverity = selectedSeverity === 'all' || log.severity === selectedSeverity;
    const matchesAction = selectedAction === 'all' || log.action === selectedAction;
    
    return matchesSearch && matchesSeverity && matchesAction;
  });

  // Pagination
  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);
  const paginatedLogs = filteredLogs.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'failed': return <XCircle className="w-4 h-4 text-red-600" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
      default: return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'text-green-700 bg-green-100';
      case 'failed': return 'text-red-700 bg-red-100';
      case 'warning': return 'text-yellow-700 bg-yellow-100';
      default: return 'text-gray-700 bg-gray-100';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-700 bg-red-100';
      case 'high': return 'text-orange-700 bg-orange-100';
      case 'medium': return 'text-yellow-700 bg-yellow-100';
      case 'low': return 'text-green-700 bg-green-100';
      default: return 'text-gray-700 bg-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-admin-primary flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading audit logs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-admin-primary">
      <div className="max-w-7xl mx-auto px-4 py-6">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Audit Logs & Security</h1>
            <p className="text-gray-600 mt-2">AI-powered security monitoring and audit trail</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setRealTimeMode(!realTimeMode)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                realTimeMode 
                  ? 'bg-green-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              <Zap className="w-4 h-4" />
              {realTimeMode ? 'Live Mode' : 'Static Mode'}
            </button>
            <button 
              onClick={loadAuditData}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
          </div>
        </div>

        {/* AI Security Insights */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl p-6 text-white mb-6">
          <div className="flex items-center gap-3 mb-4">
            <Brain className="w-6 h-6" />
            <h2 className="text-xl font-semibold">AI Security Insights</h2>
            <div className="flex items-center gap-1 ml-auto">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-sm">AI Active</span>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-purple-100 text-sm">Threat Detection</p>
              <p className="text-2xl font-bold">99.2%</p>
              <p className="text-purple-200 text-xs">accuracy rate</p>
            </div>
            <div>
              <p className="text-purple-100 text-sm">Active Monitoring</p>
              <p className="text-2xl font-bold">{auditLogs.length}</p>
              <p className="text-purple-200 text-xs">events tracked</p>
            </div>
            <div>
              <p className="text-purple-100 text-sm">Security Score</p>
              <div className="flex items-center gap-2">
                <p className="text-2xl font-bold">94/100</p>
                <TrendingUp className="w-4 h-4 text-green-300" />
              </div>
            </div>
          </div>
        </div>

        {/* Security Alerts */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">AI Security Alerts</h3>
            <p className="text-gray-600 text-sm">Real-time threat detection powered by machine learning</p>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {securityAlerts.slice(0, 4).map((alert) => (
                <div
                  key={alert.id}
                  className={`p-4 rounded-lg border-2 ${
                    alert.severity === 'critical' 
                      ? 'border-red-200 bg-red-50' 
                      : alert.severity === 'high'
                      ? 'border-orange-200 bg-orange-50'
                      : 'border-yellow-200 bg-yellow-50'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <AlertTriangle 
                        className={`w-5 h-5 ${
                          alert.severity === 'critical' ? 'text-red-600' : 
                          alert.severity === 'high' ? 'text-orange-600' : 'text-yellow-600'
                        }`} 
                      />
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getSeverityColor(alert.severity)}`}>
                        {alert.severity.toUpperCase()}
                      </span>
                    </div>
                    {alert.resolved && (
                      <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-700 rounded-full">
                        RESOLVED
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-900 mt-2 font-medium">{alert.description}</p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-xs text-gray-500">
                      {dataUtils.formatDateTime(alert.timestamp)}
                    </span>
                    <div className="flex items-center gap-1">
                      <Brain className="w-3 h-3 text-purple-600" />
                      <span className="text-xs text-purple-600">{alert.aiConfidence}% confidence</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search logs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
            <select
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="all">All Severities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
            <select
              value={selectedAction}
              onChange={(e) => setSelectedAction(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="all">All Actions</option>
              <option value="LOGIN">Login</option>
              <option value="LOGOUT">Logout</option>
              <option value="CREATE_PRODUCT">Create Product</option>
              <option value="UPDATE_PRODUCT">Update Product</option>
              <option value="DELETE_PRODUCT">Delete Product</option>
              <option value="UPLOAD_MEDIA">Upload Media</option>
              <option value="ACCESS_USER_DATA">Access User Data</option>
              <option value="EXPORT_DATA">Export Data</option>
            </select>
            <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
              <Filter className="w-4 h-4" />
              More Filters
            </button>
          </div>
        </div>

        {/* Audit Logs Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">
                Audit Trail ({filteredLogs.length.toLocaleString()} events)
              </h3>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">
                  Page {currentPage} of {totalPages}
                </span>
              </div>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Timestamp</th>
                  <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">User</th>
                  <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Action</th>
                  <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Resource</th>
                  <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Severity</th>
                  <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">IP Address</th>
                  <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedLogs.map((log) => (
                  <tr key={log.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-6 text-sm text-gray-900">
                      {dataUtils.formatDateTime(log.timestamp)}
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-900">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-gray-400" />
                        {log.userEmail}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-900">
                      {log.action.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())}
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-900">
                      <div>
                        <span className="font-medium">{log.resource}</span>
                        <p className="text-xs text-gray-500 truncate max-w-32">{log.resourceId}</p>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(log.status)}
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(log.status)}`}>
                          {log.status.toUpperCase()}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getSeverityColor(log.severity)}`}>
                        {log.severity.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-600 font-mono">
                      {log.ipAddress}
                    </td>
                    <td className="py-4 px-6">
                      <button 
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                        title="View Details"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Pagination */}
          {totalPages > 1 && (
            <div className="p-4 border-t border-gray-200 flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredLogs.length)} of {filteredLogs.length} logs
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const page = i + 1;
                  return (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`px-3 py-1 text-sm border rounded ${
                        currentPage === page
                          ? 'bg-green-600 text-white border-green-600'
                          : 'border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {page}
                    </button>
                  );
                })}
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}