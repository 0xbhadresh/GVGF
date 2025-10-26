import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { Guarantee } from '@/types';

interface UseActiveGuaranteesReturn {
  guarantees: Guarantee[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useActiveGuarantees(): UseActiveGuaranteesReturn {
  const { address } = useAccount();
  const [guarantees, setGuarantees] = useState<Guarantee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchActiveGuarantees = async () => {
    if (!address) {
      setGuarantees([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // For demo purposes, let's add some mock data alongside real data
      const now = Math.floor(Date.now() / 1000);
      const mockGuarantees: Guarantee[] = [
        {
          id: 1001,
          payer: address,
          recipient: '0x9876543210987654321098765432109876543210',
          principal: '1000000000', // 1000 PYUSD
          sgp: '10000000', // 10 PYUSD
          trancheA: '6000000', // 6 PYUSD
          trancheB: '4000000', // 4 PYUSD
          startTime: now - 82800, // 23 hours ago (ready to settle in 1 hour)
          tts: 86400, // 24 hours
          fxPriceId: '0xa995d00bb36a63cef7fd2c287dc105fc8f3d93779f062f09551b0af3e81ec30b',
          lockedFxRate: '85000000', // 0.85
          gnfId: 1001,
          status: 2, // ACTIVE
          nftImageUrl: 'https://gateway.lighthouse.storage/ipfs/QmNFTExample1',
          nftMetadataCid: 'QmMetadataExample1',
        },
        {
          id: 1002,
          payer: address,
          recipient: '0x1111222233334444555566667777888899990000',
          principal: '500000000', // 500 PYUSD
          sgp: '5000000', // 5 PYUSD
          trancheA: '3000000', // 3 PYUSD
          trancheB: '2000000', // 2 PYUSD
          startTime: now - 86400, // 24 hours ago (ready to settle now)
          tts: 86400, // 24 hours
          fxPriceId: '0x84c2dde9633d93d1bcad84e7dc41c9d56578b7ec52fabedc1f335d673df0a7c1',
          lockedFxRate: '73000000', // 0.73
          gnfId: 1002,
          status: 2, // ACTIVE
          nftImageUrl: 'https://gateway.lighthouse.storage/ipfs/QmNFTExample2',
          nftMetadataCid: 'QmMetadataExample2',
        },
        {
          id: 1003,
          payer: address,
          recipient: '0x2222333344445555666677778888999900001111',
          principal: '2000000000', // 2000 PYUSD
          sgp: '20000000', // 20 PYUSD
          trancheA: '12000000', // 12 PYUSD
          trancheB: '8000000', // 8 PYUSD
          startTime: now - 3600, // 1 hour ago (just started)
          tts: 172800, // 48 hours
          fxPriceId: '0x84c2dde9633d93d1bcad84e7dc41c9d56578b7ec52fabedc1f335d673df0a7c1',
          lockedFxRate: '105000000', // 1.05
          gnfId: 1003,
          status: 2, // ACTIVE
          nftImageUrl: 'https://gateway.lighthouse.storage/ipfs/QmNFTExample3',
          nftMetadataCid: 'QmMetadataExample3',
        }
      ];

      // Try to fetch real data first, then fall back to mock data
      try {
        const url = new URL('/api/guarantees/active', window.location.origin);
        url.searchParams.set('address', address);

        const response = await fetch(url.toString());
        
        if (response.ok) {
          const data = await response.json();
          if (Array.isArray(data) && data.length > 0) {
            setGuarantees(data);
            return;
          }
        }
      } catch (fetchError) {
        console.log('Real data fetch failed, using mock data:', fetchError);
      }

      // Use mock data for demonstration
      setGuarantees(mockGuarantees);
      
    } catch (err) {
      console.error('Error fetching active guarantees:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch guarantees');
      setGuarantees([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActiveGuarantees();
  }, [address]);

  return {
    guarantees,
    loading,
    error,
    refetch: fetchActiveGuarantees,
  };
}
