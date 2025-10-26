'use client';

import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { Guarantee } from '@/types';
import { formatPYUSD, getStatusColor, getStatusText, shortenAddress, formatTimeRemaining } from '@/lib/utils';
import { 
  MagnifyingGlassIcon, 
  FunnelIcon, 
  ArrowDownTrayIcon,
  EyeIcon,
  ClockIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

export function TransactionHistory() {
  const { address } = useAccount();
  const [guarantees, setGuarantees] = useState<Guarantee[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  // Mock data for demonstration
  useEffect(() => {
    const mockGuarantees: Guarantee[] = [
      {
        id: 1,
        payer: address || '0x1234567890123456789012345678901234567890',
        recipient: '0x9876543210987654321098765432109876543210',
        principal: '1000000000', // 1000 PYUSD
        sgp: '10000000', // 10 PYUSD
        trancheA: '6000000', // 6 PYUSD
        trancheB: '4000000', // 4 PYUSD
        startTime: Math.floor(Date.now() / 1000) - 3600, // 1 hour ago
        tts: 86400, // 24 hours
        fxPriceId: '0xa995d00bb36a63cef7fd2c287dc105fc8f3d93779f062f09551b0af3e81ec30b',
        lockedFxRate: '85000000', // 0.85
        gnfId: 1,
        status: 2, // ACTIVE
      },
      {
        id: 2,
        payer: address || '0x1234567890123456789012345678901234567890',
        recipient: '0x1111222233334444555566667777888899990000',
        principal: '500000000', // 500 PYUSD
        sgp: '5000000', // 5 PYUSD
        trancheA: '3000000', // 3 PYUSD
        trancheB: '2000000', // 2 PYUSD
        startTime: Math.floor(Date.now() / 1000) - 172800, // 2 days ago
        tts: 86400, // 24 hours
        fxPriceId: '0x84c2dde9633d93d1bcad84e7dc41c9d56578b7ec52fabedc1f335d673df0a7c1',
        lockedFxRate: '73000000', // 0.73
        gnfId: 2,
        status: 3, // SETTLED
      },
    ];

    setTimeout(() => {
      setGuarantees(mockGuarantees);
      setLoading(false);
    }, 1000);
  }, [address]);

  // Filter and sort guarantees
  const filteredGuarantees = guarantees
    .filter(g => {
      const matchesSearch = searchTerm === '' || 
        g.id.toString().includes(searchTerm) ||
        g.recipient.toLowerCase().includes(searchTerm.toLowerCase()) ||
        g.gnfId.toString().includes(searchTerm);
      
      const matchesStatus = statusFilter === 'all' || g.status.toString() === statusFilter;
      
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return b.startTime - a.startTime;
        case 'oldest':
          return a.startTime - b.startTime;
        case 'amount-high':
          return Number(BigInt(b.principal) - BigInt(a.principal));
        case 'amount-low':
          return Number(BigInt(a.principal) - BigInt(b.principal));
        default:
          return 0;
      }
    });

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: '2', label: 'Active' },
    { value: '3', label: 'Settled' },
    { value: '4', label: 'MIN Claim Paid' },
    { value: '5', label: 'Refunded' },
  ];

  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'oldest', label: 'Oldest First' },
    { value: 'amount-high', label: 'Amount: High to Low' },
    { value: 'amount-low', label: 'Amount: Low to High' },
  ];

  if (loading) {
    return (
      <div className="p-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Transaction History</h2>
          <p className="text-gray-600">View and manage your guarantee transactions</p>
        </div>
        
        <div className="card">
          <div className="animate-pulse">
            <div className="flex justify-between items-center mb-6">
              <div className="h-8 bg-gray-200 rounded w-64"></div>
              <div className="flex space-x-2">
                <div className="h-8 bg-gray-200 rounded w-32"></div>
                <div className="h-8 bg-gray-200 rounded w-32"></div>
              </div>
            </div>
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Transaction History</h2>
        <p className="text-gray-600">View and manage your guarantee transactions</p>
      </div>

      <div className="card">
        {/* Filters and Search */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by ID, recipient, or NFT..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          
          <div className="flex space-x-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field min-w-[140px]"
            >
              {statusOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input-field min-w-[160px]"
            >
              {sortOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            
            <button className="btn-outline flex items-center">
              <ArrowDownTrayIcon className="w-4 h-4 mr-2" />
              Export
            </button>
          </div>
        </div>

        {/* Results Summary */}
        <div className="flex justify-between items-center mb-4 text-sm text-gray-600">
          <span>
            Showing {filteredGuarantees.length} of {guarantees.length} transactions
          </span>
          <span>
            Total Value: {formatPYUSD(filteredGuarantees.reduce((sum, g) => sum + BigInt(g.principal), 0n))} PYUSD
          </span>
        </div>

        {/* Table */}
        {filteredGuarantees.length === 0 ? (
          <div className="text-center py-12">
            <ClockIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Transactions Found</h3>
            <p className="text-gray-600">
              {searchTerm || statusFilter !== 'all' 
                ? 'Try adjusting your search or filters'
                : 'Your transaction history will appear here once you create guarantees'
              }
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Guarantee
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Recipient
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Time Remaining
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    NFT
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredGuarantees.map((guarantee) => {
                  const timeRemaining = formatTimeRemaining(guarantee.startTime, guarantee.tts);
                  const isExpired = timeRemaining === 'Expired';
                  
                  return (
                    <tr key={guarantee.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-8 w-8">
                            <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center">
                              <span className="text-xs font-medium text-primary-600">
                                #{guarantee.id}
                              </span>
                            </div>
                          </div>
                          <div className="ml-3">
                            <div className="text-sm font-medium text-gray-900">
                              Guarantee #{guarantee.id}
                            </div>
                            <div className="text-sm text-gray-500">
                              {new Date(guarantee.startTime * 1000).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 font-mono">
                          {shortenAddress(guarantee.recipient)}
                        </div>
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {formatPYUSD(guarantee.principal)} PYUSD
                        </div>
                        <div className="text-sm text-gray-500">
                          SGP: {formatPYUSD(guarantee.sgp)}
                        </div>
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`status-badge ${getStatusColor(guarantee.status)}`}>
                          {getStatusText(guarantee.status)}
                        </span>
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className={`text-sm ${isExpired ? 'text-red-600' : 'text-gray-900'}`}>
                          {timeRemaining}
                        </div>
                        {guarantee.status === 2 && isExpired && (
                          <div className="text-xs text-green-600 font-medium">
                            Ready to settle
                          </div>
                        )}
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          #{guarantee.gnfId}
                        </div>
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex space-x-2">
                          <button className="text-primary-600 hover:text-primary-900">
                            <EyeIcon className="w-4 h-4" />
                          </button>
                          {guarantee.status === 2 && isExpired && (
                            <button className="text-green-600 hover:text-green-900">
                              <CheckCircleIcon className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {filteredGuarantees.length > 10 && (
          <div className="flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3 sm:px-6 mt-6">
            <div className="flex flex-1 justify-between sm:hidden">
              <button className="btn-outline">Previous</button>
              <button className="btn-outline">Next</button>
            </div>
            <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  Showing <span className="font-medium">1</span> to{' '}
                  <span className="font-medium">{Math.min(10, filteredGuarantees.length)}</span> of{' '}
                  <span className="font-medium">{filteredGuarantees.length}</span> results
                </p>
              </div>
              <div>
                <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm" aria-label="Pagination">
                  <button className="btn-outline rounded-l-md">Previous</button>
                  <button className="btn-outline rounded-r-md">Next</button>
                </nav>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
