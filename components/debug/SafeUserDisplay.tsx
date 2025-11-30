'use client';

/**
 * Safe User Display Component
 * Prevents rendering user objects directly
 * Use this to wrap any user data display
 */

interface SafeUserDisplayProps {
  user: any;
  fields?: string[];
  className?: string;
}

export function SafeUserDisplay({ user, fields, className }: SafeUserDisplayProps) {
  if (!user) {
    return <span className={className}>No user data</span>;
  }

  // If user is already a string, render it directly
  if (typeof user === 'string') {
    return <span className={className}>{user}</span>;
  }

  // If user is an object, extract specific fields
  if (typeof user === 'object') {
    if (fields) {
      const displayText = fields
        .map(field => user[field])
        .filter(Boolean)
        .join(' ');
      return <span className={className}>{displayText || 'N/A'}</span>;
    }

    // Default: show name or email
    const displayText =
      `${user.firstName || user.first_name || ''} ${user.lastName || user.last_name || ''}`.trim() ||
      user.email ||
      user.name ||
      'User';

    return <span className={className}>{displayText}</span>;
  }

  // Fallback for other types
  return <span className={className}>{String(user)}</span>;
}

/**
 * Utility function to safely extract user display name
 */
export function getUserDisplayName(user: any): string {
  if (!user) return 'Unknown User';
  if (typeof user === 'string') return user;

  return (
    `${user.firstName || user.first_name || ''} ${user.lastName || user.last_name || ''}`.trim() ||
    user.email ||
    user.name ||
    'User'
  );
}
