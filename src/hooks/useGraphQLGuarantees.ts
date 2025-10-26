import { useQuery, useLazyQuery } from '@apollo/client/react';
import { useAccount } from 'wagmi';
import {
  GET_USER_GUARANTEES,
  GET_GUARANTEE_BY_ID,
  GET_RECENT_GUARANTEES,
  GET_GUARANTEE_STATS,
  GET_SETTLEMENT_EVENTS,
  GET_PYUSD_FLOWS,
  GET_USER_NFTS,
  SEARCH_GUARANTEES,
  GET_BLOCKCHAIN_EVENTS
} from '@/lib/graphql/queries';
import {
  GetUserGuaranteesResponse,
  GetGuaranteeByIdResponse,
  GetRecentGuaranteesResponse,
  GetGuaranteeStatsResponse,
  GetSettlementEventsResponse,
  GetPYUSDFlowsResponse,
  GetUserNFTsResponse,
  SearchGuaranteesResponse,
  GetBlockchainEventsResponse,
  GuaranteeFilters,
  PaginationParams,
  Guarantee,
  formatGuaranteeAmount,
  formatFXRate,
  formatTimestamp
} from '@/lib/graphql/types';

// Hook to get user's guarantees (as payer and recipient)
export const useUserGuarantees = () => {
  const { address } = useAccount();
  
  const { data, loading, error, refetch } = useQuery<GetUserGuaranteesResponse>(
    GET_USER_GUARANTEES,
    {
      variables: { userAddress: address?.toLowerCase() },
      skip: !address,
      pollInterval: 30000, // Poll every 30 seconds for updates
      errorPolicy: 'all'
    }
  );

  const allGuarantees = [
    ...(data?.guaranteesAsPayer || []),
    ...(data?.guaranteesAsRecipient || [])
  ].sort((a, b) => parseInt(b.createdAt) - parseInt(a.createdAt));

  const activeGuarantees = allGuarantees.filter(g => g.status === 'Pending');
  const settledGuarantees = allGuarantees.filter(g => g.status === 'Settled');
  const claimedGuarantees = allGuarantees.filter(g => g.status === 'Claimed');

  return {
    guarantees: allGuarantees,
    activeGuarantees,
    settledGuarantees,
    claimedGuarantees,
    loading,
    error,
    refetch
  };
};

// Hook to get a specific guarantee by ID
export const useGuaranteeById = (guaranteeId: string) => {
  const { data, loading, error, refetch } = useQuery<GetGuaranteeByIdResponse>(
    GET_GUARANTEE_BY_ID,
    {
      variables: { id: guaranteeId },
      skip: !guaranteeId,
      pollInterval: 15000, // More frequent polling for individual guarantee
      errorPolicy: 'all'
    }
  );

  return {
    guarantee: data?.guarantee,
    loading,
    error,
    refetch
  };
};

// Hook to get recent guarantees with pagination
export const useRecentGuarantees = (pagination: PaginationParams) => {
  const { data, loading, error, refetch, fetchMore } = useQuery<GetRecentGuaranteesResponse>(
    GET_RECENT_GUARANTEES,
    {
      variables: pagination,
      errorPolicy: 'all'
    }
  );

  const loadMore = () => {
    return fetchMore({
      variables: {
        skip: (pagination.skip || 0) + pagination.first
      },
      updateQuery: (prev: GetRecentGuaranteesResponse, { fetchMoreResult }: { fetchMoreResult?: GetRecentGuaranteesResponse }) => {
        if (!fetchMoreResult) return prev;
        return {
          guarantees: [...prev.guarantees, ...fetchMoreResult.guarantees]
        };
      }
    });
  };

  return {
    guarantees: data?.guarantees || [],
    loading,
    error,
    refetch,
    loadMore
  };
};

// Hook to get guarantee statistics
export const useGuaranteeStats = () => {
  const { data, loading, error, refetch } = useQuery<GetGuaranteeStatsResponse>(
    GET_GUARANTEE_STATS,
    {
      pollInterval: 60000, // Poll every minute for stats
      errorPolicy: 'all'
    }
  );

  const stats = data?.guarantees || [];
  
  const totalGuarantees = stats.length;
  const totalVolume = stats.reduce((sum: number, g: any) => sum + formatGuaranteeAmount(g.principal), 0);
  const activeCount = stats.filter((g: any) => g.status === 'Pending').length;
  const settledCount = stats.filter((g: any) => g.status === 'Settled').length;
  const claimedCount = stats.filter((g: any) => g.status === 'Claimed').length;
  
  const averageAmount = totalGuarantees > 0 ? totalVolume / totalGuarantees : 0;

  return {
    totalGuarantees,
    totalVolume,
    activeCount,
    settledCount,
    claimedCount,
    averageAmount,
    loading,
    error,
    refetch
  };
};

// Hook to get settlement events for a guarantee
export const useSettlementEvents = (guaranteeId: string) => {
  const { data, loading, error, refetch } = useQuery<GetSettlementEventsResponse>(
    GET_SETTLEMENT_EVENTS,
    {
      variables: { guaranteeId },
      skip: !guaranteeId,
      pollInterval: 30000,
      errorPolicy: 'all'
    }
  );

  return {
    events: data?.settlementEvents || [],
    loading,
    error,
    refetch
  };
};

// Hook to get PYUSD flows for a user
export const usePYUSDFlows = (first: number = 50) => {
  const { address } = useAccount();
  
  const { data, loading, error, refetch } = useQuery<GetPYUSDFlowsResponse>(
    GET_PYUSD_FLOWS,
    {
      variables: { userAddress: address?.toLowerCase(), first },
      skip: !address,
      pollInterval: 30000,
      errorPolicy: 'all'
    }
  );

  const allFlows = [
    ...(data?.pyusdFlowsFrom || []),
    ...(data?.pyusdFlowsTo || [])
  ].sort((a, b) => parseInt(b.timestamp) - parseInt(a.timestamp));

  return {
    flows: allFlows,
    incomingFlows: data?.pyusdFlowsTo || [],
    outgoingFlows: data?.pyusdFlowsFrom || [],
    loading,
    error,
    refetch
  };
};

// Hook to get user's NFTs
export const useUserNFTs = () => {
  const { address } = useAccount();
  
  const { data, loading, error, refetch } = useQuery<GetUserNFTsResponse>(
    GET_USER_NFTS,
    {
      variables: { owner: address?.toLowerCase() },
      skip: !address,
      pollInterval: 60000,
      errorPolicy: 'all'
    }
  );

  return {
    nfts: data?.guaranteeNFTs || [],
    loading,
    error,
    refetch
  };
};

// Hook for searching guarantees with filters
export const useSearchGuarantees = () => {
  const [searchGuarantees, { data, loading, error }] = useLazyQuery<SearchGuaranteesResponse>(
    SEARCH_GUARANTEES,
    {
      errorPolicy: 'all'
    }
  );

  const search = (filters: GuaranteeFilters, pagination: PaginationParams) => {
    return searchGuarantees({
      variables: {
        ...filters,
        ...pagination
      }
    });
  };

  return {
    search,
    results: data?.guarantees || [],
    loading,
    error
  };
};

// Hook to get blockchain events for audit trail
export const useBlockchainEvents = (first: number = 100) => {
  const { data, loading, error, refetch } = useQuery<GetBlockchainEventsResponse>(
    GET_BLOCKCHAIN_EVENTS,
    {
      variables: { first },
      pollInterval: 30000,
      errorPolicy: 'all'
    }
  );

  return {
    guaranteeInitiatedEvents: data?.guaranteeInitiateds || [],
    settlementExecutedEvents: data?.settlementExecuteds || [],
    loading,
    error,
    refetch
  };
};

// Utility hook for real-time guarantee updates
export const useGuaranteeUpdates = (guaranteeId: string) => {
  const { guarantee, loading, error, refetch } = useGuaranteeById(guaranteeId);
  const { events } = useSettlementEvents(guaranteeId);

  // Check if guarantee needs attention (e.g., ready for settlement)
  const needsAttention = guarantee && guarantee.status === 'Pending' && 
    parseInt(guarantee.createdAt) + parseInt(guarantee.tts) <= Date.now() / 1000;

  return {
    guarantee,
    events,
    needsAttention,
    loading,
    error,
    refetch
  };
};
