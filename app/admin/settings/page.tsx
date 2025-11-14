'use client';

import React, { useState, useEffect } from 'react';
import { useAdminUser } from '@/components/admin/AdminUserContext';
import { useSuccessToast, useErrorToast, useWarningToast, useInfoToast } from '@/components/admin/shared/Toast';
import { UserRole, hasPermission, PERMISSIONS } from '@/types/userService';
import { userService } from '@/lib/api/externalApiService';
import {
  User,
  Shield,
  Bell,
  Users,
  Trash2,
  Settings as SettingsIcon,
  Eye,
  EyeOff,
  Mail,
  Globe,
  Lock,
  Search,
  Save,
  Database,
  Key,
  Palette,
  Zap,
  Monitor,
  AlertCircle
} from 'lucide-react';

interface BlockedUser {
  id: string;
  username: string;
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
  const [settings, setSettings] = useState({
    email: user?.email || 'admin@biovision.com',
    optOutRecommendations: false,
    disableFollowing: false,
    whoCanMessageYou: 'anyone', // 'anyone', 'people-you-follow', 'no-one'
    whoCanTagYou: 'anyone',
    receiveEmailSummary: true,
    whoCanTagYouInComments: 'anyone',
    eventsNotifications: true,
    upcomingEvents: true,
    newsletterAnnouncements: true,
    emailOnResourceInvite: false,
    emailOnNewsItems: false,
    emailOnDirectMessage: false,
    emailOnMention: false,
    networkActivityEmail: false,
    browserNotifications: true,
    blockedUsers: [] as BlockedUser[]
  });

  const handleToggle = (key: string, value?: any) => {
    setSettings(prev => ({
      ...prev,
      [key]: value !== undefined ? value : !prev[key as keyof typeof prev]
    }));
    setHasUnsavedChanges(true);
  };

  // Save settings function
  const saveSettings = async (section: string) => {
    setLoading(true);
    try {
      // Simulate API call to save settings
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Show success notification
      successToast(
        'Settings Saved', 
        `Your ${section} settings have been successfully updated.`
      );
      
      setHasUnsavedChanges(false);
      
      // Optional: Update user context if email or profile info changed
      if (section === 'account' && user) {
        // Update user context with new settings if needed
        console.log('Account settings saved:', settings);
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
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      successToast(
        'All Settings Saved', 
        'All your preferences have been successfully updated.',
        {
          label: 'View Changes',
          onClick: () => console.log('Current settings:', settings)
        }
      );
      
      setHasUnsavedChanges(false);
      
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
    setSettings(prev => ({
      ...prev,
      blockedUsers: [...prev.blockedUsers, newUser]
    }));
    successToast('User Blocked', `${username.trim()} has been blocked.`);
    setHasUnsavedChanges(true);
  };

  const initiateAccountDeletion = () => {
    if (confirm('Are you sure you want to delete your account? This action is permanent.')) {
      errorToast('Action Not Implemented', 'Account deletion is not yet implemented.');
    }
  };

  const tabs = [
    { id: 'account', label: 'Account Information', icon: User },
    { id: 'privacy', label: 'Privacy & Display', icon: Eye },
    { id: 'notifications', label: 'Email Notifications', icon: Bell },
    { id: 'blocked', label: 'Blocked Users', icon: Users },
    { id: 'delete', label: 'Delete Account', icon: Trash2, danger: true },
  ];

  return (
    <div className="min-h-screen bg-admin-primary p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 mb-1">Settings</h1>
            <p className="text-gray-600">Manage your account settings here</p>
            {hasUnsavedChanges && (
              <p className="text-sm text-amber-600 mt-1">⚠️ You have unsaved changes</p>
            )}
          </div>
          <div className="flex items-center gap-4">
            {hasUnsavedChanges && (
              <button
                onClick={saveAllSettings}
                disabled={loading}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <Save className="w-4 h-4" />
                )}
                {loading ? 'Saving...' : 'Save All Changes'}
              </button>
            )}
            <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-semibold">
                {user?.first_name?.charAt(0) || 'A'}
              </span>
            </div>
          </div>
        </div>

        {/* Single Column Layout */}
        <div className="bg-white rounded-xl shadow-sm">
          {/* Tab Navigation */}
          <div className="border-b border-gray-200 px-6 py-4">
            <nav className="flex space-x-8">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-3 py-2 text-sm font-medium border-b-2 transition-colors ${
                      activeTab === tab.id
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
                        value={settings.email}
                        onChange={(e) => handleToggle('email', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="admin@biovision.com"
                      />
                    </div>
                    <div className="flex items-start gap-2">
                      <input
                        type="checkbox"
                        id="optOut"
                        checked={settings.optOutRecommendations}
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
                        checked={settings.disableFollowing}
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
                    {settings.blockedUsers.length > 0 ? (
                      <div className="space-y-2">
                        <h3 className="text-sm font-medium text-gray-700">Blocked Users ({settings.blockedUsers.length})</h3>
                        <div className="space-y-1 max-h-40 overflow-y-auto">
                          {settings.blockedUsers.map((blockedUser: any) => (
                            <div key={blockedUser.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                              <span className="text-sm text-gray-700">@{blockedUser.username}</span>
                              <button
                                onClick={() => {
                                  setSettings(prev => ({
                                    ...prev,
                                    blockedUsers: prev.blockedUsers.filter(u => u.id !== blockedUser.id)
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

              {/* Delete Account */}
              {activeTab === 'delete' && (
                <div className="space-y-6">
                  <h2 className="text-lg font-semibold text-red-600">Delete Account</h2>
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertCircle className="w-5 h-5 text-red-600" />
                      <h3 className="font-medium text-red-800">Warning: This action cannot be undone</h3>
                    </div>
                    <p className="text-sm text-red-700">
                      Deleting your account will permanently remove all your data, including settings, content, and user information.
                    </p>
                  </div>
                  <p className="text-sm text-gray-600">
                    Would you like to delete your Biovision account, <span className="text-blue-600">@{user?.first_name || 'admin'}?</span>
                  </p>
                  <p className="text-sm text-gray-600">
                    This account contains <span className="font-medium">branches and drafts</span>. Deleting your account will remove all of your content and user
                    associated with it.
                  </p>
                  
                  <div className="space-y-4">
                    <div className="flex items-start gap-2">
                      <input
                        type="checkbox"
                        id="confirmDelete"
                        className="mt-1 w-4 h-4 text-red-600 border-gray-300 rounded focus:ring-red-500"
                      />
                      <label htmlFor="confirmDelete" className="text-sm text-gray-700">
                        I understand that this action is permanent and cannot be undone
                      </label>
                    </div>
                    
                    <button
                      onClick={initiateAccountDeletion}
                      className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete My Account
                    </button>
                  </div>
                  
                  <div className="text-xs text-gray-500">
                    <strong>Alternative:</strong> You can also temporarily deactivate your account instead of deleting it. 
                    <span className="text-blue-600 cursor-pointer hover:underline">Learn more about deactivation</span>
                  </div>
                </div>
              )}
          </div>
        </div>
      </div>
    </div>
  );
}
