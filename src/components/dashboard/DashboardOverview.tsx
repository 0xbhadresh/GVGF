'use client';

import { useState, useEffect } from 'react';
import { useAccount, useContractRead } from 'wagmi';
import { CONTRACTS, SETTLEMENT_ESCROW_ABI } from '@/lib/contracts';
import { MetricsCards } from './MetricsCards';
import { ActiveGuarantees } from './ActiveGuarantees';
import { FXChart } from './FXChart';
import { RecentActivity } from './RecentActivity';
import { NFTGallery } from './NFTGallery';
import { useActiveGuarantees } from '@/hooks/useActiveGuarantees';
import { Guarantee } from '@/types';

export function DashboardOverview() {
  const { address } = useAccount();
  const [allGuarantees, setAllGuarantees] = useState<Guarantee[]>([]);
  const [allGuaranteesLoading, setAllGuaranteesLoading] = useState(true);
  
  // Use the new hook for active guarantees
  const { 
    guarantees: activeGuarantees, 
    loading: activeLoading, 
    error: activeError,
    refetch: refetchActive 
  } = useActiveGuarantees();

  // Get next guarantee ID to know how many guarantees exist
  const { data: nextGuaranteeId } = useContractRead({
    address: CONTRACTS.SETTLEMENT_ESCROW,
    abi: SETTLEMENT_ESCROW_ABI,
    functionName: 'nextGuaranteeId',
  });

  // Fetch all guarantees for metrics and history (including settled ones)
  useEffect(() => {
    const fetchAllGuarantees = async () => {
      if (!nextGuaranteeId || nextGuaranteeId === 0n || !address) {
        setAllGuaranteesLoading(false);
        return;
      }

      try {
        setAllGuaranteesLoading(true);
        const guaranteePromises = [];
        
        // Fetch guarantees from 1 to nextGuaranteeId - 1
        for (let i = 1; i < Number(nextGuaranteeId); i++) {
          guaranteePromises.push(
            fetch(`/api/guarantee/${i}`).then(res => res.json()).catch(() => null)
          );
        }

        const results = await Promise.allSettled(guaranteePromises);
        const validGuarantees = results
          .filter((result): result is PromiseFulfilledResult<Guarantee> => 
            result.status === 'fulfilled' && result.value && result.value.id > 0
          )
          .map(result => result.value)
          .filter(g => 
            g.payer.toLowerCase() === address.toLowerCase() || 
            g.recipient.toLowerCase() === address.toLowerCase()
          );

        setAllGuarantees(validGuarantees);
      } catch (error) {
        console.error('Error fetching all guarantees:', error);
      } finally {
        setAllGuaranteesLoading(false);
      }
    };

    fetchAllGuarantees();
  }, [nextGuaranteeId, address]);

  const settledGuarantees = allGuarantees.filter(g => g.status === 3); // SETTLED
  const loading = activeLoading || allGuaranteesLoading;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Dashboard Overview</h2>
          <p className="text-gray-600">Monitor your guarantees and settlement activity</p>
        </div>
        <div className="flex items-center space-x-4">
          <button
            onClick={refetchActive}
            disabled={activeLoading}
            className="px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {activeLoading ? 'Refreshing...' : 'Refresh Active'}
          </button>
          <div className="text-sm text-gray-500">
            Last updated: {new Date().toLocaleTimeString()}
          </div>
        </div>
      </div>

      <MetricsCards 
        guarantees={allGuarantees}
        loading={loading}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ActiveGuarantees 
          guarantees={activeGuarantees}
          loading={activeLoading}
        />
        <FXChart />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentActivity 
          guarantees={allGuarantees.slice(0, 5)}
          loading={loading}
        />
        <NFTGallery 
          guarantees={allGuarantees}
          loading={loading}
        />
      </div>
      
      {activeError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex">
            <div className="text-red-600 text-sm">
              <strong>Error loading active guarantees:</strong> {activeError}
              <button 
                onClick={refetchActive}
                className="ml-2 underline hover:no-underline"
              >
                Retry
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
