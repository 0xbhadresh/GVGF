'use client';

import { Guarantee } from '@/types';
import { formatPYUSD, formatTimeRemaining, calculateProgress, shortenAddress, canSettle, getSettlementTime } from '@/lib/utils';
import { generateNFTPreview } from '@/lib/nftGeneratorClient';
import { PYUSDAmount } from '@/components/ui/PYUSDLogo';
import { ClockIcon, UserIcon, CurrencyDollarIcon, ShieldCheckIcon, ExclamationTriangleIcon, CheckCircleIcon, PhotoIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';

interface ActiveGuaranteesProps {
  guarantees: Guarantee[];
  loading: boolean;
}

export function ActiveGuarantees({ guarantees, loading }: ActiveGuaranteesProps) {
  if (loading) {
    return (
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Active Guarantees</h3>
          <div className="h-4 bg-gray-200 rounded w-16 animate-pulse"></div>
        </div>
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="border border-gray-200 rounded-lg p-4 animate-pulse">
              <div className="flex items-center justify-between mb-3">
                <div className="h-4 bg-gray-200 rounded w-20"></div>
                <div className="h-6 bg-gray-200 rounded w-24"></div>
              </div>
              <div className="space-y-2">
                <div className="h-3 bg-gray-200 rounded w-full"></div>
                <div className="h-3 bg-gray-200 rounded w-3/4"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (guarantees.length === 0) {
    return (
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Active Guarantees</h3>
          <span className="text-sm text-gray-500">0 active</span>
        </div>
        <div className="text-center py-8">
          <ShieldCheckIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h4 className="text-lg font-medium text-gray-900 mb-2">No Active Guarantees</h4>
          <p className="text-gray-600 mb-4">
            Create your first guarantee to start securing cross-border payments.
          </p>
          <Link href="/create" className="btn-primary">
            Create Guarantee
          </Link>
        </div>
      </div>
    );
  }

  const readyToSettle = guarantees.filter(g => canSettle(g.startTime, g.tts));
  const nearingSettlement = guarantees.filter(g => {
    const progress = calculateProgress(g.startTime, g.tts);
    return progress > 75 && !canSettle(g.startTime, g.tts);
  });

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Active Guarantees</h3>
        <span className="text-sm text-gray-500">{guarantees.length} active</span>
      </div>
      
      {/* Settlement Status Summary */}
      {guarantees.length > 0 && (
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="text-center p-3 bg-green-50 border border-green-200 rounded-lg">
            <div className="text-lg font-semibold text-green-700">{readyToSettle.length}</div>
            <div className="text-xs text-green-600">Ready to Settle</div>
          </div>
          <div className="text-center p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="text-lg font-semibold text-yellow-700">{nearingSettlement.length}</div>
            <div className="text-xs text-yellow-600">Nearing Settlement</div>
          </div>
          <div className="text-center p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="text-lg font-semibold text-blue-700">{guarantees.length - readyToSettle.length - nearingSettlement.length}</div>
            <div className="text-xs text-blue-600">In Progress</div>
          </div>
        </div>
      )}
      
      <div className="space-y-4 max-h-96 overflow-y-auto custom-scrollbar">
        {guarantees.map((guarantee) => {
          const progress = calculateProgress(guarantee.startTime, guarantee.tts);
          const timeRemaining = formatTimeRemaining(guarantee.startTime, guarantee.tts);
          const canSettleNow = canSettle(guarantee.startTime, guarantee.tts);
          const settlementTime = getSettlementTime(guarantee.startTime, guarantee.tts);
          const isExpired = timeRemaining === 'Expired';
          
          return (
            <div
              key={guarantee.id}
              className={`border rounded-lg p-4 hover:border-gray-300 transition-colors cursor-pointer ${
                canSettleNow ? 'border-green-300 bg-green-50' : 'border-gray-200'
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-start space-x-3">
                  {/* NFT Preview Image */}
                  <div className="flex-shrink-0">
                    <div className="w-16 h-16 rounded-lg overflow-hidden border-2 border-gray-200 shadow-sm">
                      <img
                        src={guarantee.nftImageUrl || generateNFTPreview(guarantee)}
                        alt={`NFT for Guarantee #${guarantee.id}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          // Fallback to generated preview if image fails to load
                          const target = e.target as HTMLImageElement;
                          target.src = generateNFTPreview(guarantee);
                        }}
                      />
                    </div>
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-sm font-medium text-gray-900">
                        Guarantee #{guarantee.id}
                      </span>
                      {canSettleNow ? (
                        <span className="status-badge text-green-700 bg-green-200 flex items-center">
                          <CheckCircleIcon className="w-3 h-3 mr-1" />
                          Ready to Settle
                        </span>
                      ) : (
                        <span className="status-badge text-blue-600 bg-blue-100">
                          Active
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center text-xs text-gray-500 mb-2">
                      <PhotoIcon className="w-3 h-3 mr-1" />
                      <span>NFT #{guarantee.gnfId}</span>
                      {guarantee.nftMetadataCid && (
                        <span className="ml-2 px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs">
                          IPFS Stored
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="text-right">
                  <PYUSDAmount 
                    amount={formatPYUSD(guarantee.principal)} 
                    size="sm" 
                    className="text-sm font-semibold text-gray-900"
                  />
                  <div className="text-xs text-gray-500">
                    SGP: {formatPYUSD(guarantee.sgp)}
                  </div>
                </div>
              </div>
              
              <div className="space-y-2 mb-3">
                <div className="flex items-center text-sm text-gray-600">
                  <UserIcon className="w-4 h-4 mr-2" />
                  <span>To: {shortenAddress(guarantee.recipient)}</span>
                </div>
                
                {/* Settlement Timing - More Prominent */}
                <div className={`flex items-center justify-between p-2 rounded-lg ${
                  canSettleNow ? 'bg-green-100 border border-green-200' : 
                  progress > 75 ? 'bg-yellow-50 border border-yellow-200' : 
                  'bg-gray-50 border border-gray-200'
                }`}>
                  <div className="flex items-center">
                    {canSettleNow ? (
                      <CheckCircleIcon className="w-4 h-4 mr-2 text-green-600" />
                    ) : progress > 75 ? (
                      <ExclamationTriangleIcon className="w-4 h-4 mr-2 text-yellow-600" />
                    ) : (
                      <ClockIcon className="w-4 h-4 mr-2 text-gray-600" />
                    )}
                    <div>
                      <div className={`text-sm font-medium ${
                        canSettleNow ? 'text-green-700' : 
                        progress > 75 ? 'text-yellow-700' : 
                        'text-gray-700'
                      }`}>
                        {canSettleNow ? 'Settlement Available' : `${timeRemaining} remaining`}
                      </div>
                      <div className="text-xs text-gray-500">
                        Settles at: {settlementTime.toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-sm font-semibold ${
                      canSettleNow ? 'text-green-700' : 
                      progress > 75 ? 'text-yellow-700' : 
                      'text-gray-700'
                    }`}>
                      {progress.toFixed(1)}%
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="space-y-2 mb-3">
                <div className="progress-bar">
                  <div 
                    className={`progress-fill transition-all duration-300 ${
                      canSettleNow ? 'bg-green-500' : 
                      progress > 75 ? 'bg-yellow-500' : 
                      'bg-blue-500'
                    }`}
                    style={{ width: `${Math.min(progress, 100)}%` }}
                  />
                </div>
              </div>
              
              <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-100">
                <div className="flex items-center space-x-2">
                  {guarantee.nftMetadataCid && (
                    <a
                      href={`https://gateway.lighthouse.storage/ipfs/${guarantee.nftMetadataCid}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center"
                    >
                      <PhotoIcon className="w-3 h-3 mr-1" />
                      View NFT Metadata
                    </a>
                  )}
                </div>
                <div className="flex space-x-2">
                  <button 
                    onClick={() => {
                      // Open NFT image in new tab
                      const imageUrl = guarantee.nftImageUrl || generateNFTPreview(guarantee);
                      window.open(imageUrl, '_blank');
                    }}
                    className="text-xs text-purple-600 hover:text-purple-700 font-medium flex items-center"
                  >
                    <PhotoIcon className="w-3 h-3 mr-1" />
                    View NFT
                  </button>
                  <button className="text-xs text-primary-600 hover:text-primary-700 font-medium">
                    Details
                  </button>
                  {canSettleNow && (
                    <button className="px-3 py-1 text-xs font-medium text-white bg-green-600 hover:bg-green-700 rounded-md transition-colors">
                      Execute Settlement
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
