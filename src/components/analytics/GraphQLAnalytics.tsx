'use client';

import { useState, useMemo } from 'react';
import { useAccount } from 'wagmi';
import { 
  useUserGuarantees, 
  useGuaranteeStats, 
  usePYUSDFlows 
} from '@/hooks/useGraphQLGuarantees';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { 
  ChartBarIcon, 
  CurrencyDollarIcon, 
  ArrowTrendingUpIcon,
  ClockIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline';
import { formatGuaranteeAmount, formatTimestamp } from '@/lib/graphql/types';

export function GraphQLAnalytics() {
  const { address, isConnected } = useAccount();
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');

  // GraphQL hooks
  const {
    guarantees,
    activeGuarantees,
    settledGuarantees,
    claimedGuarantees,
    loading: guaranteesLoading,
    error: guaranteesError,
    refetch: refetchGuarantees
  } = useUserGuarantees();

  const {
    totalGuarantees,
    totalVolume,
    activeCount,
    settledCount,
    claimedCount,
    averageAmount,
    loading: statsLoading,
    error: statsError,
    refetch: refetchStats
  } = useGuaranteeStats();

  const {
    flows,
    incomingFlows,
    outgoingFlows,
    loading: flowsLoading,
    error: flowsError,
    refetch: refetchFlows
  } = usePYUSDFlows(200);

  const isLoading = guaranteesLoading || statsLoading || flowsLoading;
  const hasError = guaranteesError || statsError || flowsError;

  // Calculate analytics data
  const analytics = useMemo(() => {
    const now = Date.now() / 1000;
    const timeRangeSeconds = {
      '7d': 7 * 24 * 3600,
      '30d': 30 * 24 * 3600,
      '90d': 90 * 24 * 3600,
      'all': Infinity
    }[timeRange];

    const cutoffTime = now - timeRangeSeconds;

    // Filter data by time range
    const filteredGuarantees = guarantees.filter(g => 
      timeRange === 'all' || parseInt(g.createdAt) >= cutoffTime
    );

    const filteredFlows = flows.filter(f => 
      timeRange === 'all' || parseInt(f.timestamp) >= cutoffTime
    );

    // Calculate metrics
    const totalVolumeInRange = filteredGuarantees.reduce(
      (sum, g) => sum + formatGuaranteeAmount(g.principal), 0
    );

    const totalFlowVolume = filteredFlows.reduce(
      (sum, f) => sum + formatGuaranteeAmount(f.amount), 0
    );

    const avgGuaranteeAmount = filteredGuarantees.length > 0 
      ? totalVolumeInRange / filteredGuarantees.length 
      : 0;

    const successRate = filteredGuarantees.length > 0
      ? (filteredGuarantees.filter(g => g.status === 'Settled').length / filteredGuarantees.length) * 100
      : 0;

    // Group by day for trend analysis
    const dailyData = filteredGuarantees.reduce((acc, g) => {
      const date = new Date(parseInt(g.createdAt) * 1000).toDateString();
      if (!acc[date]) {
        acc[date] = { count: 0, volume: 0 };
      }
      acc[date].count += 1;
      acc[date].volume += formatGuaranteeAmount(g.principal);
      return acc;
    }, {} as Record<string, { count: number; volume: number }>);

    const trendData = Object.entries(dailyData)
      .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
      .slice(-7); // Last 7 days

    return {
      totalVolumeInRange,
      totalFlowVolume,
      avgGuaranteeAmount,
      successRate,
      guaranteeCount: filteredGuarantees.length,
      flowCount: filteredFlows.length,
      trendData
    };
  }, [guarantees, flows, timeRange]);

  const handleRefreshAll = async () => {
    try {
      await Promise.all([
        refetchGuarantees(),
        refetchStats(),
        refetchFlows()
      ]);
    } catch (error) {
      console.error('Error refreshing analytics:', error);
    }
  };

  if (!isConnected) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <ChartBarIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Connect Your Wallet
          </h3>
          <p className="text-gray-600">
            Please connect your wallet to view your analytics.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h2>
          <p className="text-gray-600">
            Real-time analytics powered by The Graph - Insights into your guarantee activity
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="all">All time</option>
          </select>
          <button
            onClick={handleRefreshAll}
            disabled={isLoading}
            className="inline-flex items-center px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ArrowPathIcon className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            {isLoading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {hasError && (
        <ErrorBanner 
          title="Analytics Error"
          message="Some analytics data may be outdated. Click refresh to try again."
          onRetry={handleRefreshAll}
        />
      )}

      {/* Loading State */}
      {isLoading && guarantees.length === 0 && (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" />
          <span className="ml-3 text-gray-600">Loading analytics data...</span>
        </div>
      )}

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Total Volume</p>
              <p className="text-2xl font-bold text-gray-900">
                ${analytics.totalVolumeInRange.toLocaleString()}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {analytics.guaranteeCount} guarantees
              </p>
            </div>
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <CurrencyDollarIcon className="w-4 h-4 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Success Rate</p>
              <p className="text-2xl font-bold text-green-600">
                {analytics.successRate.toFixed(1)}%
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Settled guarantees
              </p>
            </div>
            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
              <ArrowTrendingUpIcon className="w-4 h-4 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Avg Amount</p>
              <p className="text-2xl font-bold text-gray-900">
                ${analytics.avgGuaranteeAmount.toLocaleString()}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Per guarantee
              </p>
            </div>
            <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
              <ChartBarIcon className="w-4 h-4 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Flow Volume</p>
              <p className="text-2xl font-bold text-gray-900">
                ${analytics.totalFlowVolume.toLocaleString()}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {analytics.flowCount} transactions
              </p>
            </div>
            <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
              <ArrowPathIcon className="w-4 h-4 text-indigo-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts and Detailed Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Status Distribution</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-yellow-500 rounded-full mr-3"></div>
                <span className="text-sm text-gray-600">Pending</span>
              </div>
              <div className="text-right">
                <span className="text-sm font-medium text-gray-900">
                  {activeGuarantees.length}
                </span>
                <span className="text-xs text-gray-500 ml-1">
                  ({guarantees.length > 0 ? ((activeGuarantees.length / guarantees.length) * 100).toFixed(1) : 0}%)
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                <span className="text-sm text-gray-600">Settled</span>
              </div>
              <div className="text-right">
                <span className="text-sm font-medium text-gray-900">
                  {settledGuarantees.length}
                </span>
                <span className="text-xs text-gray-500 ml-1">
                  ({guarantees.length > 0 ? ((settledGuarantees.length / guarantees.length) * 100).toFixed(1) : 0}%)
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-blue-500 rounded-full mr-3"></div>
                <span className="text-sm text-gray-600">Claimed</span>
              </div>
              <div className="text-right">
                <span className="text-sm font-medium text-gray-900">
                  {claimedGuarantees.length}
                </span>
                <span className="text-xs text-gray-500 ml-1">
                  ({guarantees.length > 0 ? ((claimedGuarantees.length / guarantees.length) * 100).toFixed(1) : 0}%)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Trend */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity Trend</h3>
          <div className="space-y-3">
            {analytics.trendData.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No data available for the selected period</p>
            ) : (
              analytics.trendData.map(([date, data]) => (
                <div key={date} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">
                    {new Date(date).toLocaleDateString()}
                  </span>
                  <div className="text-right">
                    <span className="text-sm font-medium text-gray-900">
                      {data.count} guarantees
                    </span>
                    <span className="text-xs text-gray-500 block">
                      ${data.volume.toLocaleString()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Flow Analysis */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">PYUSD Flow Analysis</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Incoming Flows</h4>
            <p className="text-2xl font-bold text-green-600">
              ${incomingFlows.reduce((sum, f) => sum + formatGuaranteeAmount(f.amount), 0).toLocaleString()}
            </p>
            <p className="text-sm text-gray-500">{incomingFlows.length} transactions</p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Outgoing Flows</h4>
            <p className="text-2xl font-bold text-red-600">
              ${outgoingFlows.reduce((sum, f) => sum + formatGuaranteeAmount(f.amount), 0).toLocaleString()}
            </p>
            <p className="text-sm text-gray-500">{outgoingFlows.length} transactions</p>
          </div>
        </div>
      </div>

      {/* Global Stats */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Global Network Stats</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">{totalGuarantees}</p>
            <p className="text-sm text-gray-600">Total Guarantees</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">${totalVolume.toLocaleString()}</p>
            <p className="text-sm text-gray-600">Total Volume</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">{activeCount}</p>
            <p className="text-sm text-gray-600">Active Now</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">${averageAmount.toLocaleString()}</p>
            <p className="text-sm text-gray-600">Avg Amount</p>
          </div>
        </div>
      </div>
    </div>
  );
}
