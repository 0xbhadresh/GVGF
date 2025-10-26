'use client';

import { useState } from 'react';
import { useAccount } from 'wagmi';
import { 
  useUserGuarantees, 
  useGuaranteeStats, 
  useUserNFTs,
  usePYUSDFlows 
} from '@/hooks/useGraphQLGuarantees';
import { MetricsCards } from './MetricsCards';
import { ActiveGuarantees } from './ActiveGuarantees';
import { FXChart } from './FXChart';
import { RecentActivity } from './RecentActivity';
import { NFTGallery } from './NFTGallery';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ErrorBanner } from '../ui/ErrorBanner';
import { PYUSDLogo } from '@/components/ui/PYUSDLogo';
import { ArrowPathIcon, ChartBarIcon } from '@heroicons/react/24/outline';
import { formatGuaranteeAmount, formatTimestamp } from '@/lib/graphql/types';

export function GraphQLDashboardOverview() {
  const { address, isConnected } = useAccount();
  const [lastRefresh, setLastRefresh] = useState(new Date());

  // GraphQL hooks for data fetching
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
    nfts,
    loading: nftsLoading,
    error: nftsError,
    refetch: refetchNFTs
  } = useUserNFTs();

  const {
    flows,
    loading: flowsLoading,
    error: flowsError,
    refetch: refetchFlows
  } = usePYUSDFlows(20);

  // Combined loading and error states
  const isLoading = guaranteesLoading || statsLoading;
  const hasError = guaranteesError || statsError || nftsError || flowsError;

  // Refresh all data
  const handleRefreshAll = async () => {
    try {
      await Promise.all([
        refetchGuarantees(),
        refetchStats(),
        refetchNFTs(),
        refetchFlows()
      ]);
      setLastRefresh(new Date());
    } catch (error) {
      console.error('Error refreshing data:', error);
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
            Please connect your wallet to view your dashboard.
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
          <h2 className="text-2xl font-bold text-gray-900">Dashboard Overview</h2>
          <p className="text-gray-600">
            Real-time data from The Graph - Monitor your guarantees and settlement activity
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <button
            onClick={handleRefreshAll}
            disabled={isLoading}
            className="inline-flex items-center px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ArrowPathIcon className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            {isLoading ? 'Refreshing...' : 'Refresh All'}
          </button>
          <div className="text-sm text-gray-500">
            Last updated: {lastRefresh.toLocaleTimeString()}
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {hasError && (
        <ErrorBanner 
          title="Data Loading Error"
          message="Some data may be outdated. Click refresh to try again."
          onRetry={handleRefreshAll}
        />
      )}

      {/* Loading State */}
      {isLoading && guarantees.length === 0 && (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" />
          <span className="ml-3 text-gray-600">Loading your dashboard data...</span>
        </div>
      )}

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Total Guarantees</p>
              <p className="text-2xl font-bold text-gray-900">
                {statsLoading ? '...' : guarantees.length}
              </p>
            </div>
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <ChartBarIcon className="w-4 h-4 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Active Guarantees</p>
              <p className="text-2xl font-bold text-green-600">
                {guaranteesLoading ? '...' : activeGuarantees.length}
              </p>
            </div>
            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Total Volume</p>
              <p className="text-2xl font-bold text-gray-900">
                {guaranteesLoading ? '...' : `$${guarantees.reduce((sum, g) => sum + formatGuaranteeAmount(g.principal), 0).toLocaleString()}`}
              </p>
            </div>
            <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
              <PYUSDLogo size="sm" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">NFTs Owned</p>
              <p className="text-2xl font-bold text-gray-900">
                {nftsLoading ? '...' : nfts.length}
              </p>
            </div>
            <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
              <span className="text-indigo-600 font-bold text-xs">NFT</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Guarantees */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Active Guarantees</h3>
            <p className="text-sm text-gray-600">Guarantees awaiting settlement</p>
          </div>
          <div className="p-6">
            {guaranteesLoading ? (
              <div className="flex items-center justify-center py-8">
                <LoadingSpinner />
                <span className="ml-2 text-gray-600">Loading guarantees...</span>
              </div>
            ) : activeGuarantees.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">No active guarantees</p>
              </div>
            ) : (
              <div className="space-y-4">
                {activeGuarantees.slice(0, 5).map((guarantee) => (
                  <div key={guarantee.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">
                        ${formatGuaranteeAmount(guarantee.principal).toLocaleString()}
                      </p>
                      <p className="text-sm text-gray-600">
                        To: {guarantee.recipient.slice(0, 6)}...{guarantee.recipient.slice(-4)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-green-600">Active</p>
                      <p className="text-xs text-gray-500">
                        {formatTimestamp(guarantee.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
            <p className="text-sm text-gray-600">Latest PYUSD flows and transactions</p>
          </div>
          <div className="p-6">
            {flowsLoading ? (
              <div className="flex items-center justify-center py-8">
                <LoadingSpinner />
                <span className="ml-2 text-gray-600">Loading activity...</span>
              </div>
            ) : flows.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">No recent activity</p>
              </div>
            ) : (
              <div className="space-y-4">
                {flows.slice(0, 5).map((flow) => (
                  <div key={flow.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">
                        ${formatGuaranteeAmount(flow.amount).toLocaleString()}
                      </p>
                      <p className="text-sm text-gray-600">
                        {flow.from.toLowerCase() === address?.toLowerCase() ? 'Sent' : 'Received'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">
                        {formatTimestamp(flow.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* NFT Gallery */}
      {nfts.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Your Guarantee NFTs</h3>
            <p className="text-sm text-gray-600">Digital certificates of your guarantees</p>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {nfts.map((nft) => (
                <div key={nft.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="aspect-square bg-gradient-to-br from-blue-400 to-purple-600 rounded-lg mb-3 flex items-center justify-center">
                    <span className="text-white font-bold text-lg">#{nft.id}</span>
                  </div>
                  <p className="font-medium text-gray-900">Guarantee NFT #{nft.id}</p>
                  <p className="text-sm text-gray-600">
                    ${formatGuaranteeAmount(nft.guarantee.principal).toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Status: {nft.guarantee.status}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
