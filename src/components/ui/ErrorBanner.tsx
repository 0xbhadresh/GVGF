import { ExclamationTriangleIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';

interface ErrorBannerProps {
  title: string;
  message: string;
  onRetry?: () => void;
  onDismiss?: () => void;
  variant?: 'error' | 'warning';
}

export function ErrorBanner({ 
  title, 
  message, 
  onRetry, 
  onDismiss,
  variant = 'error' 
}: ErrorBannerProps) {
  const [isDismissed, setIsDismissed] = useState(false);

  if (isDismissed) return null;

  const handleDismiss = () => {
    setIsDismissed(true);
    onDismiss?.();
  };

  const bgColor = variant === 'error' ? 'bg-red-50' : 'bg-yellow-50';
  const borderColor = variant === 'error' ? 'border-red-200' : 'border-yellow-200';
  const iconColor = variant === 'error' ? 'text-red-400' : 'text-yellow-400';
  const titleColor = variant === 'error' ? 'text-red-800' : 'text-yellow-800';
  const messageColor = variant === 'error' ? 'text-red-700' : 'text-yellow-700';
  const buttonColor = variant === 'error' ? 'text-red-600 hover:text-red-500' : 'text-yellow-600 hover:text-yellow-500';

  return (
    <div className={`rounded-lg border p-4 ${bgColor} ${borderColor}`}>
      <div className="flex">
        <div className="flex-shrink-0">
          <ExclamationTriangleIcon className={`h-5 w-5 ${iconColor}`} />
        </div>
        <div className="ml-3 flex-1">
          <h3 className={`text-sm font-medium ${titleColor}`}>
            {title}
          </h3>
          <div className={`mt-2 text-sm ${messageColor}`}>
            <p>{message}</p>
          </div>
          {onRetry && (
            <div className="mt-4">
              <div className="-mx-2 -my-1.5 flex">
                <button
                  type="button"
                  onClick={onRetry}
                  className={`rounded-md px-2 py-1.5 text-sm font-medium ${buttonColor} hover:bg-opacity-75 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-red-50 focus:ring-red-600`}
                >
                  Try again
                </button>
              </div>
            </div>
          )}
        </div>
        <div className="ml-auto pl-3">
          <div className="-mx-1.5 -my-1.5">
            <button
              type="button"
              onClick={handleDismiss}
              className={`inline-flex rounded-md p-1.5 ${iconColor} hover:bg-opacity-20 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-red-50 focus:ring-red-600`}
            >
              <span className="sr-only">Dismiss</span>
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
