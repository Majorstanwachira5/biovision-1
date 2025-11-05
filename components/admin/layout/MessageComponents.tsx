import React from 'react';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';
import { spacing, utils } from '@/lib/design-system';

interface MessageProps {
  message: string;
  onDismiss?: () => void;
  className?: string;
}

export function SuccessMessage({ message, onDismiss, className }: MessageProps) {
  return (
    <div className={utils.cn(
      'bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg flex items-center',
      spacing.sectionGap,
      className
    )}>
      <CheckCircle className="h-5 w-5 mr-2" />
      <span className="flex-1">{message}</span>
      {onDismiss && (
        <button onClick={onDismiss} className="ml-auto hover:bg-green-100 p-1 rounded">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export function ErrorMessage({ message, onDismiss, className }: MessageProps) {
  return (
    <div className={utils.cn(
      'bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg flex items-center',
      spacing.sectionGap,
      className
    )}>
      <AlertCircle className="h-5 w-5 mr-2" />
      <span className="flex-1">{message}</span>
      {onDismiss && (
        <button onClick={onDismiss} className="ml-auto hover:bg-red-100 p-1 rounded">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export function InfoMessage({ message, onDismiss, className }: MessageProps) {
  return (
    <div className={utils.cn(
      'bg-blue-50 border border-blue-200 text-blue-800 px-4 py-3 rounded-lg flex items-center',
      spacing.sectionGap,
      className
    )}>
      <Info className="h-5 w-5 mr-2" />
      <span className="flex-1">{message}</span>
      {onDismiss && (
        <button onClick={onDismiss} className="ml-auto hover:bg-blue-100 p-1 rounded">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

interface MessageContainerProps {
  successMessage?: string;
  errorMessage?: string;
  infoMessage?: string;
  onDismissSuccess?: () => void;
  onDismissError?: () => void;
  onDismissInfo?: () => void;
  className?: string;
}

export function MessageContainer({
  successMessage,
  errorMessage,
  infoMessage,
  onDismissSuccess,
  onDismissError,
  onDismissInfo,
  className,
}: MessageContainerProps) {
  if (!successMessage && !errorMessage && !infoMessage) return null;

  return (
    <div className={className}>
      {successMessage && (
        <SuccessMessage message={successMessage} onDismiss={onDismissSuccess} />
      )}
      {errorMessage && (
        <ErrorMessage message={errorMessage} onDismiss={onDismissError} />
      )}
      {infoMessage && (
        <InfoMessage message={infoMessage} onDismiss={onDismissInfo} />
      )}
    </div>
  );
}
