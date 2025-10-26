'use client';

import { useState } from 'react';
import { useAccount } from 'wagmi';
import { 
  useUserGuarantees, 
  usePYUSDFlows, 
  useBlockchainEvents,
  useSearchGuarantees 
} from '@/hooks/useGraphQLGuarantees';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { 
  MagnifyingGlassIcon, 
  FunnelIcon, 
  ArrowTopRightOnSquareIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationCircleIcon
} from '@heroicons/react/24/outline';
import { formatGuaranteeAmount, formatTimestamp, GuaranteeStatus } from '@/lib/graphql/types';

type FilterType = 'all' | 'guarantees' | 'flows' | 'events';
type StatusFilter = 'all' | 'Pending' | 'Settled' | 'Claimed';

export function GraphQLTransactionHistory() {
  const { address, isConnected } = useAccount();
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // GraphQL hooks
  const {
    guarantees,
    loading: guaranteesLoading,
    error: guaranteesError,
    refetch: refetchGuarantees
  } = useUserGuarantees();

  const {
    flows,
    loading: flowsLoading,
    error: flowsError,
    refetch: refetchFlows
  } = usePYUSDFlows(100);

  const {
    guaranteeInitiatedEvents,
    settlementExecutedEvents,
    loading: eventsLoading,
    error: eventsError,
    refetch: refetchEvents
  } = useBlockchainEvents(50);

  const { search, results: searchResults, loading: searchLoading } = useSearchGuarantees();

  const isLoading = guaranteesLoading || flowsLoading || eventsLoading || searchLoading;
  const hasError = guaranteesError || flowsError || eventsError;

  // Filter data based on active filters
  const filteredGuarantees = guarantees.filter(g => {
    if (statusFilter !== 'all' && g.status !== statusFilter) return false;
    if (searchTerm && !g.id.toLowerCase().includes(searchTerm.toLowerCase()) && 
        !g.recipient.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !g.payer.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const filteredFlows = flows.filter(f => {
    if (searchTerm && !f.id.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !f.from.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !f.to.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const handleRefreshAll = async () => {
    try {
      await Promise.all([
        refetchGuarantees(),
        refetchFlows(),
        refetchEvents()
      ]);
    } catch (error) {
      console.error('Error refreshing data:', error);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Pending':
        return <ClockIcon className="w-4 h-4 text-yellow-500" />;
      case 'Settled':
        return <CheckCircleIcon className="w-4 h-4 text-green-500" />;
      case 'Claimed':
        return <ExclamationCircleIcon className="w-4 h-4 text-blue-500" />;
      default:
        return <ClockIcon className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'Settled':
        return 'bg-green-100 text-green-800';
      case 'Claimed':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (!isConnected) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <ClockIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Connect Your Wallet
          </h3>
          <p className="text-gray-600">
            Please connect your wallet to view your transaction history.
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
          <h2 className="text-2xl font-bold text-gray-900">Transaction History</h2>
          <p className="text-gray-600">
            Real-time transaction data from The Graph - All your guarantees, flows, and events
          </p>
        </div>
        <button
          onClick={handleRefreshAll}
          disabled={isLoading}
          className="inline-flex items-center px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading && <LoadingSpinner size="sm" className="mr-2" />}
          {isLoading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {/* Error Banner */}
      {hasError && (
        <ErrorBanner 
          title="Data Loading Error"
          message="Some transaction data may be outdated. Click refresh to try again."
          onRetry={handleRefreshAll}
        />
      )}

      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by ID, address, or transaction hash..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Type Filter */}
          <div className="flex items-center space-x-2">
            <FunnelIcon className="w-4 h-4 text-gray-400" />
            <select
              value={activeFilter}
              onChange={(e) => setActiveFilter(e.target.value as FilterType)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Types</option>
              <option value="guarantees">Guarantees</option>
              <option value="flows">PYUSD Flows</option>
              <option value="events">Blockchain Events</option>
            </select>
          </div>

          {/* Status Filter */}
          {(activeFilter === 'all' || activeFilter === 'guarantees') && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Settled">Settled</option>
              <option value="Claimed">Claimed</option>
            </select>
          )}
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" />
          <span className="ml-3 text-gray-600">Loading transaction history...</span>
        </div>
      )}

      {/* Content */}
      <div className="space-y-6">
        {/* Guarantees */}
        {(activeFilter === 'all' || activeFilter === 'guarantees') && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                Guarantees ({filteredGuarantees.length})
              </h3>
            </div>
            <div className="divide-y divide-gray-200">
              {filteredGuarantees.length === 0 ? (
                <div className="p-6 text-center text-gray-500">
                  No guarantees found matching your filters.
                </div>
              ) : (
                filteredGuarantees.map((guarantee) => (
                  <div key={guarantee.id} className="p-6 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        {getStatusIcon(guarantee.status)}
                        <div>
                          <div className="flex items-center space-x-2">
                            <p className="font-medium text-gray-900">
                              Guarantee #{guarantee.id}
                            </p>
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(guarantee.status)}`}>
                              {guarantee.status}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600">
                            ${formatGuaranteeAmount(guarantee.principal).toLocaleString()} PYUSD
                          </p>
                          <p className="text-xs text-gray-500">
                            To: {guarantee.recipient.slice(0, 6)}...{guarantee.recipient.slice(-4)}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-900">
                          {formatTimestamp(guarantee.createdAt).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatTimestamp(guarantee.createdAt).toLocaleTimeString()}
                        </p>
                        {guarantee.nft && (
                          <p className="text-xs text-blue-600 mt-1">
                            NFT #{guarantee.nft.id}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* PYUSD Flows */}
        {(activeFilter === 'all' || activeFilter === 'flows') && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                PYUSD Flows ({filteredFlows.length})
              </h3>
            </div>
            <div className="divide-y divide-gray-200">
              {filteredFlows.length === 0 ? (
                <div className="p-6 text-center text-gray-500">
                  No PYUSD flows found matching your filters.
                </div>
              ) : (
                filteredFlows.map((flow) => (
                  <div key={flow.id} className="p-6 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          flow.from.toLowerCase() === address?.toLowerCase() 
                            ? 'bg-red-100 text-red-600' 
                            : 'bg-green-100 text-green-600'
                        }`}>
                          <ArrowTopRightOnSquareIcon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            {flow.from.toLowerCase() === address?.toLowerCase() ? 'Sent' : 'Received'} PYUSD
                          </p>
                          <p className="text-sm text-gray-600">
                            ${formatGuaranteeAmount(flow.amount).toLocaleString()}
                          </p>
                          <p className="text-xs text-gray-500">
                            {flow.from.toLowerCase() === address?.toLowerCase() 
                              ? `To: ${flow.to.slice(0, 6)}...${flow.to.slice(-4)}`
                              : `From: ${flow.from.slice(0, 6)}...${flow.from.slice(-4)}`
                            }
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-900">
                          {formatTimestamp(flow.timestamp).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatTimestamp(flow.timestamp).toLocaleTimeString()}
                        </p>
                        {flow.guarantee && (
                          <p className="text-xs text-blue-600 mt-1">
                            Guarantee #{flow.guarantee.id}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Blockchain Events */}
        {(activeFilter === 'all' || activeFilter === 'events') && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                Blockchain Events ({guaranteeInitiatedEvents.length + settlementExecutedEvents.length})
              </h3>
            </div>
            <div className="divide-y divide-gray-200">
              {[...guaranteeInitiatedEvents, ...settlementExecutedEvents]
                .sort((a, b) => parseInt(b.blockTimestamp) - parseInt(a.blockTimestamp))
                .map((event) => (
                  <div key={event.id} className="p-6 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-8 h-8 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center">
                          <span className="text-xs font-bold">
                            {'internal_id' in event ? 'G' : 'S'}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            {'internal_id' in event ? 'Guarantee Initiated' : 'Settlement Executed'}
                          </p>
                          <p className="text-sm text-gray-600">
                            {'principal' in event 
                              ? `$${formatGuaranteeAmount(event.principal).toLocaleString()} PYUSD`
                              : `Payout: $${formatGuaranteeAmount(event.payout).toLocaleString()}`
                            }
                          </p>
                          <p className="text-xs text-gray-500">
                            Block #{event.blockNumber}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-900">
                          {formatTimestamp(event.blockTimestamp).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatTimestamp(event.blockTimestamp).toLocaleTimeString()}
                        </p>
                        <a
                          href={`https://sepolia.etherscan.io/tx/${event.transactionHash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-blue-600 hover:text-blue-800 mt-1 inline-flex items-center"
                        >
                          View on Etherscan
                          <ArrowTopRightOnSquareIcon className="w-3 h-3 ml-1" />
                        </a>
                      </div>
                    </div>
                  </div>
                ))
              }
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
