'use client';

import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount, useBalance } from 'wagmi';
import { CONTRACTS } from '@/lib/contracts';
import { formatPYUSD } from '@/lib/utils';
import { PYUSDAmount } from '@/components/ui/PYUSDLogo';
import { BellIcon } from '@heroicons/react/24/outline';

export function Header() {
  const { address } = useAccount();
  const { data: pyusdBalance } = useBalance({
    address,
    token: CONTRACTS.PYUSD,
  });

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">GVGF Dashboard</h1>
          <p className="text-sm text-gray-600">Global Value Guarantee Fabric</p>
        </div>
        
        <div className="flex items-center space-x-4">
          {pyusdBalance && (
            <div className="bg-gray-50 rounded-lg px-3 py-2">
              <div className="text-xs text-gray-500">Balance</div>
              <PYUSDAmount 
                amount={formatPYUSD(pyusdBalance.value)} 
                size="sm" 
              />
            </div>
          )}
          
          <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
            <BellIcon className="w-5 h-5" />
          </button>
          
          <ConnectButton />
        </div>
      </div>
    </header>
  );
}
