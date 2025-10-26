'use client';

import { Guarantee } from '@/types';
import { formatPYUSD, getStatusColor, getStatusText, shortenAddress } from '@/lib/utils';
import { 
  ClockIcon, 
  CheckCircleIcon, 
  ExclamationTriangleIcon,
  ArrowRightIcon 
} from '@heroicons/react/24/outline';

interface RecentActivityProps {
  guarantees: Guarantee[];
  loading: boolean;
}

export function RecentActivity({ guarantees, loading }: RecentActivityProps) {
  // Sort by most recent first
  const sortedGuarantees = [...guarantees].sort((a, b) => b.startTime - a.startTime);

  const getActivityIcon = (status: number) => {
    switch (status) {
      case 2: // ACTIVE
        return ClockIcon;
      case 3: // SETTLED
        return CheckCircleIcon;
      case 4: // MIN_CLAIM_PAID
        return ExclamationTriangleIcon;
      default:
        return ClockIcon;
    }
  };

  const getActivityDescription = (guarantee: Guarantee) => {
    switch (guarantee.status) {
      case 2:
        return `Guarantee initiated for ${formatPYUSD(guarantee.principal)} PYUSD`;
      case 3:
        return `Settlement executed for ${formatPYUSD(guarantee.principal)} PYUSD`;
      case 4:
        return `MIN claim paid for ${formatPYUSD(guarantee.principal)} PYUSD`;
      default:
        return `Guarantee #${guarantee.id} status updated`;
    }
  };

  if (loading) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Recent Activity</h3>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center space-x-4 animate-pulse">
              <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
              <div className="h-6 bg-gray-200 rounded w-16"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (sortedGuarantees.length === 0) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Recent Activity</h3>
        <div className="text-center py-8">
          <ClockIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h4 className="text-lg font-medium text-gray-900 mb-2">No Recent Activity</h4>
          <p className="text-gray-600">
            Your guarantee activity will appear here once you create or interact with guarantees.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
        <button className="text-sm text-primary-600 hover:text-primary-700 font-medium">
          View All
        </button>
      </div>

      <div className="space-y-4">
        {sortedGuarantees.map((guarantee) => {
          const ActivityIcon = getActivityIcon(guarantee.status);
          const timeAgo = new Date(guarantee.startTime * 1000).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          });

          return (
            <div
              key={guarantee.id}
              className="flex items-center space-x-4 p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                guarantee.status === 2 ? 'bg-blue-100' :
                guarantee.status === 3 ? 'bg-green-100' :
                'bg-orange-100'
              }`}>
                <ActivityIcon className={`w-5 h-5 ${
                  guarantee.status === 2 ? 'text-blue-600' :
                  guarantee.status === 3 ? 'text-green-600' :
                  'text-orange-600'
                }`} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2 mb-1">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    Guarantee #{guarantee.id}
                  </p>
                  <ArrowRightIcon className="w-3 h-3 text-gray-400" />
                  <span className="text-sm text-gray-600 truncate">
                    {shortenAddress(guarantee.recipient)}
                  </span>
                </div>
                <p className="text-sm text-gray-600 truncate">
                  {getActivityDescription(guarantee)}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {timeAgo}
                </p>
              </div>

              <div className="flex flex-col items-end space-y-1">
                <span className={`status-badge ${getStatusColor(guarantee.status)}`}>
                  {getStatusText(guarantee.status)}
                </span>
                <span className="text-xs text-gray-500">
                  NFT #{guarantee.gnfId}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {sortedGuarantees.length > 5 && (
        <div className="mt-4 pt-4 border-t border-gray-200 text-center">
          <button className="text-sm text-primary-600 hover:text-primary-700 font-medium">
            Load More Activity
          </button>
        </div>
      )}
    </div>
  );
}
