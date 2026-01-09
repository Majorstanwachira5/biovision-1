"use client";

import { useAdminUser } from '@/components/admin/AdminUserContext';
import { useErrorToast, useInfoToast, useSuccessToast, useWarningToast } from '@/components/admin/shared/Toast';
import { biovisionApi } from '@/lib/api-config';
import {
  Bell,
  Check,
  Edit2,
  Eye,
  Globe,
  Plus,
  Save,
  Search,
  ToggleLeft,
  ToggleRight,
  Trash2,
  User,
  Users,
  X,
  RefreshCw,
  Database
} from 'lucide-react';
import { useEffect, useState } from 'react';

interface BlockedUser {
  id: string;
  username: string;
}

interface Language {
  id: string;
  code: string;
  name: string;
  isActive: boolean;
  isDefault: boolean;
}

export default function AdminSettings() {
  const { user } = useAdminUser();
  const successToast = useSuccessToast();
  const errorToast = useErrorToast();
  const warningToast = useWarningToast();
  const infoToast = useInfoToast();

  const [activeTab, setActiveTab] = useState('account');
  const [loading, setLoading] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [settings, setSettings] = useState<any>({});

  // Language State
  const [languages, setLanguages] = useState<Language[]>([]);
  const [isAddingLanguage, setIsAddingLanguage] = useState(false);
  const [newLanguage, setNewLanguage] = useState({ code: '', name: '' });
  const [editingLanguage, setEditingLanguage] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ code: '', name: '' });

  // Elasticsearch State
  const [isInitializingIndex, setIsInitializingIndex] = useState(false);
  const [isReindexing, setIsReindexing] = useState(false);
  const [lastReindexCount, setLastReindexCount] = useState<number | null>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);
      try {
        const response = await biovisionApi.getSystemSettings();
        if (response.success) {
          setSettings(response.data);
        } else {
          errorToast('Error', 'Failed to fetch settings.');
        }
      } catch (error) {
        errorToast('Error', 'Failed to fetch settings.');
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  // Fetch languages when tab becomes active
  useEffect(() => {
    if (activeTab === 'languages') {
      fetchLanguages();
    }
  }, [activeTab]);

  const fetchLanguages = async () => {
    try {
      const response = await biovisionApi.getLanguages();
      if (response.success) {
        // Handle wrapped data structure if needed
        const data = Array.isArray(response.data) ? response.data : (response as any).data || [];
        setLanguages(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error("Failed to fetch languages:", error);
    }
  };

  const handleToggle = (key: string, value?: any) => {
    setSettings((prev: any) => ({
      ...prev,
      [key]: value !== undefined ? value : !prev[key as keyof typeof prev]
    }));
    setHasUnsavedChanges(true);
  };

  // Save settings function
  const saveSettings = async (section: string) => {
    setLoading(true);
    try {
      const response = await biovisionApi.updateSystemSettings(settings);
      if (response.success) {
        successToast(
          'Settings Saved',
          `Your ${section} settings have been successfully updated.`
        );
        setHasUnsavedChanges(false);
      } else {
        errorToast('Save Failed', 'Failed to save your settings. Please try again.');
      }
    } catch (error) {
      errorToast(
        'Save Failed',
        'Failed to save your settings. Please try again.'
      );
      console.error('Failed to save settings:', error);
    } finally {
      setLoading(false);
    }
  };

  // Save all settings
  const saveAllSettings = async () => {
    setLoading(true);
    try {
      const response = await biovisionApi.updateSystemSettings(settings);
      if (response.success) {
        successToast(
          'All Settings Saved',
          'All your preferences have been successfully updated.',
          {
            label: 'View Changes',
            onClick: () => console.log('Current settings:', settings)
          }
        );
        setHasUnsavedChanges(false);
      } else {
        errorToast('Save Failed', 'Failed to save all settings. Please try again.');
      }
    } catch (error) {
      errorToast('Save Failed', 'Failed to save all settings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const blockUser = (username: string) => {
    if (!username.trim()) {
      warningToast('Invalid Username', 'Please enter a username to block.');
      return;
    }
    const newUser: BlockedUser = { id: new Date().getTime().toString(), username: username.trim() };
    setSettings((prev: any) => ({
      ...prev,
      blockedUsers: [...(prev.blockedUsers || []), newUser]
    }));
    successToast('User Blocked', `${username.trim()} has been blocked.`);
    setHasUnsavedChanges(true);
  };

  // Language Actions
  const handleAddLanguage = async () => {
    if (!newLanguage.code || !newLanguage.name) {
      warningToast("Validation Error", "Please fill in all fields");
      return;
    }

    try {
      const response = await biovisionApi.createLanguage(newLanguage);
      if (response.success) {
        successToast("Success", "Language added successfully");
        setNewLanguage({ code: '', name: '' });
        setIsAddingLanguage(false);
        fetchLanguages();
      } else {
        errorToast("Error", response.message || "Failed to add language");
      }
    } catch (err) {
      errorToast("Error", "Failed to add language");
    }
  };

  const handleDeleteLanguage = async (id: string) => {
    if (!confirm("Are you sure you want to delete this language?")) return;
    try {
      const response = await biovisionApi.deleteLanguage(id);
      if (response.success) {
        successToast("Success", "Language deleted");
        fetchLanguages();
      } else {
        errorToast("Error", response.message || "Failed to delete");
      }
    } catch (err) {
      errorToast("Error", "Failed to delete language");
    }
  };

  const handleToggleLanguageStatus = async (lang: Language) => {
    try {
      const response = await biovisionApi.updateLanguage(lang.id, { isActive: !lang.isActive });
      if (response.success) {
        fetchLanguages();
      }
    } catch (err) {
      errorToast("Error", "Failed to update status");
    }
  };

  const handleSetDefaultLanguage = async (lang: Language) => {
    try {
      const response = await biovisionApi.updateLanguage(lang.id, { isDefault: true });
      if (response.success) {
        fetchLanguages();
        successToast("Success", `${lang.name} set as default`);
      }
    } catch (err) {
      errorToast("Error", "Failed to update default language");
    }
  };

  const startEditing = (lang: Language) => {
    setEditingLanguage(lang.id);
    setEditForm({ code: lang.code, name: lang.name });
  };

  const saveEditing = async (id: string) => {
    try {
      const response = await biovisionApi.updateLanguage(id, editForm);
      if (response.success) {
        setEditingLanguage(null);
        fetchLanguages();
        successToast("Success", "Language updated");
      }
    } catch (err) {
      errorToast("Error", "Failed to update language");
    }
  };

  // Elasticsearch Actions
  const handleInitSearchIndex = async () => {
    setIsInitializingIndex(true);
    try {
      const response = await biovisionApi.initSearchIndex();
      if (response.success) {
        successToast("Index Initialized", response.data?.message || "Elasticsearch index has been initialized successfully.");
      } else {
        errorToast("Initialization Failed", response.message || "Failed to initialize search index.");
      }
    } catch (err: any) {
      errorToast("Error", err.message || "Failed to initialize search index. Make sure Elasticsearch is running.");
    } finally {
      setIsInitializingIndex(false);
    }
  };

  const handleReindexProducts = async () => {
    setIsReindexing(true);
    setLastReindexCount(null);
    try {
      const response = await biovisionApi.reindexProducts();
      if (response.success) {
        const count = response.data?.count || 0;
        setLastReindexCount(count);
        successToast("Reindexing Complete", `Successfully indexed ${count} products.`);
      } else {
        errorToast("Reindexing Failed", response.message || "Failed to reindex products.");
      }
    } catch (err: any) {
      errorToast("Error", err.message || "Failed to reindex products. Make sure Elasticsearch is running.");
    } finally {
      setIsReindexing(false);
    }
  };

  const tabs = [
    { id: 'account', label: 'Account Information', icon: User },
    { id: 'languages', label: 'Languages', icon: Globe },
    { id: 'search', label: 'Search / Elasticsearch', icon: Search },
    { id: 'privacy', label: 'Privacy & Display', icon: Eye },
    { id: 'notifications', label: 'Email Notifications', icon: Bell },
    { id: 'blocked', label: 'Blocked Users', icon: Users, danger: true },
  ];

  return (
    <div className="min-h-screen bg-[#F5F5F5]">
      {loading && !Object.keys(settings).length && activeTab !== 'languages' ? (
        <div className="flex justify-center items-center min-h-screen">
          <div className="w-16 h-16 border-4 border-green-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <>
          {/* Header */}
          <div className="bg-white border-b border-gray-200 px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-semibold text-gray-900">Settings</h1>
                <p className="text-sm text-gray-600 mt-1">
                  Manage your account and system settings here
                  {hasUnsavedChanges && <span className="text-amber-600 ml-2">⚠️ Unsaved changes</span>}
                </p>
              </div>
              {hasUnsavedChanges && (
                <button
                  onClick={saveAllSettings}
                  disabled={loading}
                  className="flex items-center gap-2 px-4 py-2 bg-[#2E7D32] text-white rounded-lg hover:bg-[#1B5E20] disabled:opacity-50 transition-colors"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="px-6 py-6">
            <div className="bg-white rounded-lg border border-gray-100">
              {/* Tab Navigation */}
              <div className="border-b border-gray-200 px-6 py-4">
                <nav className="flex space-x-8 overflow-x-auto">
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-3 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === tab.id
                          ? 'text-green-600 border-green-600'
                          : tab.danger
                            ? 'text-red-600 border-transparent hover:border-red-300'
                            : 'text-gray-500 border-transparent hover:border-gray-300 hover:text-gray-700'
                          }`}
                      >
                        <Icon className="w-4 h-4" />
                        {tab.label}
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Content */}
              <div className="p-6">
                {/* Account Information */}
                {activeTab === 'account' && (
                  <div className="space-y-6">
                    <h2 className="text-lg font-semibold text-gray-900">Account Information</h2>
                    <div className="space-y-4">
                      <div>
                        <input
                          type="email"
                          value={settings.email || ''}
                          onChange={(e) => handleToggle('email', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="admin@biovision.com"
                        />
                      </div>
                      <div className="flex items-start gap-2">
                        <input
                          type="checkbox"
                          id="optOut"
                          checked={settings.optOutRecommendations || false}
                          onChange={() => handleToggle('optOutRecommendations')}
                          className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        />
                        <label htmlFor="optOut" className="text-sm text-gray-700">
                          Opt out of recommendations based on my project views and appearances
                        </label>
                      </div>
                      <div className="flex items-start gap-2">
                        <input
                          type="checkbox"
                          id="disableFollowing"
                          checked={settings.disableFollowing || false}
                          onChange={() => handleToggle('disableFollowing')}
                          className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        />
                        <label htmlFor="disableFollowing" className="text-sm text-gray-700">
                          Disable people to hide my profile or website.
                          <span className="text-blue-600 cursor-pointer hover:underline ml-1">
                            Learn about this option's advanced
                          </span>
                        </label>
                      </div>
                      <div className="text-xs text-gray-500">
                        <strong>Note:</strong> Your changes will not take effect until seven months.
                        <span className="text-blue-600 cursor-pointer hover:underline">Learn More</span>
                      </div>
                    </div>

                    {/* Save Button */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                      {hasUnsavedChanges && (
                        <p className="text-sm text-amber-600">You have unsaved changes</p>
                      )}
                      <div className="flex gap-2 ml-auto">
                        <button
                          onClick={() => saveSettings('account')}
                          disabled={loading}
                          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          {loading ? (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          ) : (
                            <Save className="w-4 h-4" />
                          )}
                          {loading ? 'Saving...' : 'Save Changes'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Languages Tab */}
                {activeTab === 'languages' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-semibold text-gray-900">Supported Languages</h2>
                      <button
                        onClick={() => setIsAddingLanguage(true)}
                        className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-md text-sm hover:bg-green-700"
                      >
                        <Plus size={16} /> Add Language
                      </button>
                    </div>

                    {isAddingLanguage && (
                      <div className="bg-gray-50 p-4 rounded-lg flex items-end gap-3 border border-gray-200">
                        <div>
                          <label className="text-xs font-semibold text-gray-600">Code (iso)</label>
                          <input
                            type="text"
                            className="w-20 px-3 py-2 border rounded-md text-sm uppercase"
                            placeholder="EN"
                            value={newLanguage.code}
                            onChange={e => setNewLanguage({ ...newLanguage, code: e.target.value.toLowerCase() })}
                          />
                        </div>
                        <div className="flex-1">
                          <label className="text-xs font-semibold text-gray-600">Name</label>
                          <input
                            type="text"
                            className="w-full px-3 py-2 border rounded-md text-sm"
                            placeholder="English"
                            value={newLanguage.name}
                            onChange={e => setNewLanguage({ ...newLanguage, name: e.target.value })}
                          />
                        </div>
                        <button
                          onClick={handleAddLanguage}
                          className="px-4 py-2 bg-green-600 text-white rounded-md text-sm"
                        >Save</button>
                        <button
                          onClick={() => setIsAddingLanguage(false)}
                          className="px-4 py-2 bg-white border border-gray-300 text-gray-600 rounded-md text-sm"
                        >Cancel</button>
                      </div>
                    )}

                    <div className="overflow-hidden border border-gray-200 rounded-lg">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Code</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Is Default</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {languages.map((lang) => (
                            <tr key={lang.id}>
                              <td className="px-6 py-4 whitespace-nowrap">
                                {editingLanguage === lang.id ? (
                                  <input
                                    className="border rounded px-2 py-1 text-sm w-full"
                                    value={editForm.name}
                                    onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                                  />
                                ) : (
                                  <div className="text-sm font-medium text-gray-900">{lang.name}</div>
                                )}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                {editingLanguage === lang.id ? (
                                  <input
                                    className="border rounded px-2 py-1 text-sm w-16 uppercase"
                                    value={editForm.code}
                                    onChange={e => setEditForm({ ...editForm, code: e.target.value })}
                                  />
                                ) : (
                                  <div className="text-sm text-gray-500 uppercase">{lang.code}</div>
                                )}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <button
                                  onClick={() => handleToggleLanguageStatus(lang)}
                                  className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${lang.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}
                                >
                                  {lang.isActive ? <ToggleRight className="w-4 h-4 mr-1" /> : <ToggleLeft className="w-4 h-4 mr-1" />}
                                  {lang.isActive ? 'Active' : 'Inactive'}
                                </button>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                {lang.isDefault ? (
                                  <span className="text-green-600 text-sm font-semibold flex items-center gap-1">
                                    <Check size={14} /> Default
                                  </span>
                                ) : (
                                  <button
                                    onClick={() => handleSetDefaultLanguage(lang)}
                                    className="text-gray-400 hover:text-green-600 text-sm"
                                  >Set as default</button>
                                )}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                {editingLanguage === lang.id ? (
                                  <div className="flex justify-end gap-2">
                                    <button onClick={() => saveEditing(lang.id)} className="text-green-600 hover:text-green-900"><Check size={16} /></button>
                                    <button onClick={() => setEditingLanguage(null)} className="text-gray-400 hover:text-gray-600"><X size={16} /></button>
                                  </div>
                                ) : (
                                  <div className="flex justify-end gap-3">
                                    <button onClick={() => startEditing(lang)} className="text-indigo-600 hover:text-indigo-900"><Edit2 size={16} /></button>
                                    {!lang.isDefault && (
                                      <button onClick={() => handleDeleteLanguage(lang.id)} className="text-red-600 hover:text-red-900"><Trash2 size={16} /></button>
                                    )}
                                  </div>
                                )}
                              </td>
                            </tr>
                          ))}
                          {languages.length === 0 && (
                            <tr>
                              <td colSpan={5} className="px-6 py-10 text-center text-gray-500 text-sm">
                                No languages found. Add one to get started.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Search / Elasticsearch Tab */}
                {activeTab === 'search' && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-lg font-semibold text-gray-900">Search / Elasticsearch</h2>
                      <p className="text-sm text-gray-500 mt-1">
                        Manage your Elasticsearch search index for products and content.
                      </p>
                    </div>

                    {/* Status Card */}
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                          <Database className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">Elasticsearch Status</h3>
                          <p className="text-sm text-gray-500">
                            {lastReindexCount !== null
                              ? `Last indexed: ${lastReindexCount} products`
                              : 'Manage your search index'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Initialize Index */}
                      <div className="bg-white border border-gray-200 rounded-xl p-6">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                            <Database className="w-5 h-5 text-green-600" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900">Initialize Index</h3>
                            <p className="text-xs text-gray-500">Create the search index schema</p>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 mb-4">
                          Initialize the Elasticsearch index with the correct mappings. Run this once when setting up search for the first time.
                        </p>
                        <button
                          onClick={handleInitSearchIndex}
                          disabled={isInitializingIndex}
                          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                        >
                          {isInitializingIndex ? (
                            <>
                              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                              Initializing...
                            </>
                          ) : (
                            <>
                              <Database className="w-5 h-5" />
                              Initialize Search Index
                            </>
                          )}
                        </button>
                      </div>

                      {/* Reindex Products */}
                      <div className="bg-white border border-gray-200 rounded-xl p-6">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                            <RefreshCw className="w-5 h-5 text-orange-600" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900">Reindex All Data</h3>
                            <p className="text-xs text-gray-500">Update products, content & events</p>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 mb-4">
                          Reindex all data (products, content, events) in the database. Run this after making bulk changes or if search results seem outdated.
                        </p>
                        <button
                          onClick={handleReindexProducts}
                          disabled={isReindexing}
                          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                        >
                          {isReindexing ? (
                            <>
                              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                              Reindexing...
                            </>
                          ) : (
                            <>
                              <RefreshCw className="w-5 h-5" />
                              Reindex All Products
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Info Box */}
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                      <h4 className="font-medium text-amber-800 mb-2">📌 Important Notes</h4>
                      <ul className="text-sm text-amber-700 space-y-1 list-disc list-inside">
                        <li>Ensure Elasticsearch is running before using these actions.</li>
                        <li>Initialize the index only once unless you need to reset the schema.</li>
                        <li>Reindexing may take time depending on the number of products.</li>
                        <li>Products are automatically indexed when created or updated.</li>
                      </ul>
                    </div>
                  </div>
                )}

                {/* Privacy & Display */}
                {activeTab === 'privacy' && (
                  <div className="space-y-6">
                    <h2 className="text-lg font-semibold text-gray-900">Privacy & Display</h2>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Users who can message you directly
                        </label>
                        <div className="flex gap-4">
                          {['anyone', 'people-you-follow', 'no-one'].map((option) => (
                            <label key={option} className="flex items-center gap-2">
                              <input
                                type="radio"
                                name="messageYou"
                                value={option}
                                checked={settings.whoCanMessageYou === option}
                                onChange={(e) => handleToggle('whoCanMessageYou', e.target.value)}
                                className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                              />
                              <span className="text-sm text-gray-700">
                                {option === 'anyone' ? 'Anyone' : option === 'people-you-follow' ? 'Only People You Follow' : 'No One'}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Users who can tag you in a comment
                        </label>
                        <div className="flex gap-4">
                          {['anyone', 'people-you-follow', 'no-one'].map((option) => (
                            <label key={option} className="flex items-center gap-2">
                              <input
                                type="radio"
                                name="tagYou"
                                value={option}
                                checked={settings.whoCanTagYou === option}
                                onChange={(e) => handleToggle('whoCanTagYou', e.target.value)}
                                className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                              />
                              <span className="text-sm text-gray-700">
                                {option === 'anyone' ? 'Anyone' : option === 'people-you-follow' ? 'Only People You Follow' : 'No One'}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Save Button */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                      {hasUnsavedChanges && (
                        <p className="text-sm text-amber-600">You have unsaved changes</p>
                      )}
                      <div className="flex gap-2 ml-auto">
                        <button
                          onClick={() => saveSettings('privacy')}
                          disabled={loading}
                          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          {loading ? (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          ) : (
                            <Save className="w-4 h-4" />
                          )}
                          {loading ? 'Saving...' : 'Save Changes'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Email Notifications */}
                {activeTab === 'notifications' && (
                  <div className="space-y-6">
                    <h2 className="text-lg font-semibold text-gray-900">Notification Settings</h2>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Receive an email summary of notifications instead of individual emails
                        </label>
                        <div className="flex gap-4">
                          <label className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="emailSummary"
                              checked={settings.receiveEmailSummary}
                              onChange={() => handleToggle('receiveEmailSummary', true)}
                              className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                            />
                            <span className="text-sm text-gray-700">On</span>
                          </label>
                          <label className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="emailSummary"
                              checked={!settings.receiveEmailSummary}
                              onChange={() => handleToggle('receiveEmailSummary', false)}
                              className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                            />
                            <span className="text-sm text-gray-700">Off</span>
                          </label>
                        </div>
                      </div>

                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-3">Events / would like to receive:</p>
                        <div className="space-y-2">
                          <label className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={settings.upcomingEvents}
                              onChange={() => handleToggle('upcomingEvents')}
                              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <span className="text-sm text-gray-700">Notifications about upcoming live events in English language</span>
                          </label>
                        </div>
                      </div>

                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-3">Newsletters / would like to receive:</p>
                        <div className="space-y-2">
                          <label className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={settings.newsletterAnnouncements}
                              onChange={() => handleToggle('newsletterAnnouncements')}
                              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <span className="text-sm text-gray-700">Announcements and special offers (forums)</span>
                          </label>
                        </div>
                      </div>

                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-3">Automatic Email Notifications Email me immediately after someone:</p>
                        <div className="space-y-2">
                          {[
                            { key: 'emailOnResourceInvite', label: 'Invites me to co-own a resource' },
                            { key: 'emailOnNewsItems', label: 'Invites me to co-own in news articles' },
                            { key: 'emailOnDirectMessage', label: 'Sends me a direct message' },
                            { key: 'emailOnMention', label: 'Publishes a story' },
                          ].map((item) => (
                            <label key={item.key} className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={settings[item.key as keyof typeof settings] as boolean}
                                onChange={() => handleToggle(item.key)}
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                              />
                              <span className="text-sm text-gray-700">{item.label}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-3">Browser Notifications</p>
                        <p className="text-sm text-gray-600 mb-3">
                          Get notification to stay up to date with the Release community.
                        </p>
                        <div className="flex gap-4">
                          <label className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="browserNotifications"
                              checked={settings.browserNotifications}
                              onChange={() => handleToggle('browserNotifications', true)}
                              className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                            />
                            <span className="text-sm text-gray-700">On</span>
                          </label>
                          <label className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="browserNotifications"
                              checked={!settings.browserNotifications}
                              onChange={() => handleToggle('browserNotifications', false)}
                              className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                            />
                            <span className="text-sm text-gray-700">Off</span>
                          </label>
                        </div>
                      </div>
                    </div>

                    {/* Save Button */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                      {hasUnsavedChanges && (
                        <p className="text-sm text-amber-600">You have unsaved changes</p>
                      )}
                      <div className="flex gap-2 ml-auto">
                        <button
                          onClick={() => saveSettings('notifications')}
                          disabled={loading}
                          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          {loading ? (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          ) : (
                            <Save className="w-4 h-4" />
                          )}
                          {loading ? 'Saving...' : 'Save Changes'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Blocked Users */}
                {activeTab === 'blocked' && (
                  <div className="space-y-6">
                    <h2 className="text-lg font-semibold text-gray-900">Block Users</h2>
                    <p className="text-sm text-gray-600">
                      Blocked users are no longer be allowed to: follow you, see your reputation in their field, comment,
                      @ mention you, or message you.
                    </p>
                    <div className="space-y-4">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Enter username"
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              const input = e.target as HTMLInputElement;
                              blockUser(input.value);
                              input.value = '';
                            }
                          }}
                        />
                        <button
                          onClick={(e) => {
                            const input = (e.target as HTMLElement).previousElementSibling as HTMLInputElement;
                            blockUser(input.value);
                            input.value = '';
                          }}
                          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                        >
                          Block User
                        </button>
                      </div>

                      {/* Blocked Users List */}
                      {settings.blockedUsers && settings.blockedUsers.length > 0 ? (
                        <div className="space-y-2">
                          <h3 className="text-sm font-medium text-gray-700">Blocked Users ({settings.blockedUsers.length})</h3>
                          <div className="space-y-1 max-h-40 overflow-y-auto">
                            {settings.blockedUsers.map((blockedUser: any) => (
                              <div key={blockedUser.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                                <span className="text-sm text-gray-700">@{blockedUser.username}</span>
                                <button
                                  onClick={() => {
                                    setSettings((prev: any) => ({
                                      ...prev,
                                      blockedUsers: prev.blockedUsers.filter((u: BlockedUser) => u.id !== blockedUser.id)
                                    }));
                                    successToast('User Unblocked', `${blockedUser.username} has been unblocked.`);
                                  }}
                                  className="text-xs text-red-600 hover:text-red-800 transition-colors"
                                >
                                  Unblock
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500">You haven't blocked any users</p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
