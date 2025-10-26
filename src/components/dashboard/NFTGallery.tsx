'use client';

import { Guarantee } from '@/types';
import { generateNFTImageUrl, generateNFTPreview } from '@/lib/nftGeneratorClient';
import { formatPYUSD, getStatusText } from '@/lib/utils';
import { PhotoIcon, ArrowTopRightOnSquareIcon, EyeIcon } from '@heroicons/react/24/outline';
import { PYUSDAmount } from '@/components/ui/PYUSDLogo';
import { useState } from 'react';

interface NFTGalleryProps {
  guarantees: Guarantee[];
  loading: boolean;
}

export function NFTGallery({ guarantees, loading }: NFTGalleryProps) {
  const [selectedNFT, setSelectedNFT] = useState<Guarantee | null>(null);
  const [showModal, setShowModal] = useState(false);

  if (loading) {
    return (
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">NFT Gallery</h3>
          <div className="h-4 bg-gray-200 rounded w-16 animate-pulse"></div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="aspect-square bg-gray-200 rounded-lg animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  if (guarantees.length === 0) {
    return (
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">NFT Gallery</h3>
          <span className="text-sm text-gray-500">0 NFTs</span>
        </div>
        <div className="text-center py-8">
          <PhotoIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h4 className="text-lg font-medium text-gray-900 mb-2">No NFTs Yet</h4>
          <p className="text-gray-600">
            Create guarantees to generate beautiful NFT collectibles.
          </p>
        </div>
      </div>
    );
  }

  const openNFTModal = (guarantee: Guarantee) => {
    setSelectedNFT(guarantee);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedNFT(null);
  };

  return (
    <>
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">NFT Gallery</h3>
          <span className="text-sm text-gray-500">{guarantees.length} NFTs</span>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {guarantees.map((guarantee) => (
            <div
              key={guarantee.id}
              className="group relative aspect-square rounded-lg overflow-hidden border-2 border-gray-200 hover:border-primary-300 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-md"
              onClick={() => openNFTModal(guarantee)}
            >
              <img
                src={guarantee.nftImageUrl || generateNFTPreview(guarantee)}
                alt={`NFT for Guarantee #${guarantee.id}`}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = generateNFTPreview(guarantee);
                }}
              />
              
              {/* Overlay */}
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all duration-200 flex items-center justify-center">
                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <EyeIcon className="w-8 h-8 text-white" />
                </div>
              </div>
              
              {/* NFT Info */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-3">
                <div className="text-white text-xs font-medium">
                  Guarantee #{guarantee.id}
                </div>
                <div className="text-white text-xs opacity-80">
                  {formatPYUSD(guarantee.principal)} PYUSD
                </div>
              </div>
              
              {/* Status Badge */}
              <div className="absolute top-2 right-2">
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  guarantee.status === 2 ? 'bg-green-500 text-white' :
                  guarantee.status === 3 ? 'bg-purple-500 text-white' :
                  'bg-gray-500 text-white'
                }`}>
                  {getStatusText(guarantee.status)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* NFT Modal */}
      {showModal && selectedNFT && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-gray-900">
                  GVGF Guarantee NFT #{selectedNFT.id}
                </h3>
                <button
                  onClick={closeModal}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                {/* NFT Image */}
                <div className="aspect-square rounded-lg overflow-hidden border border-gray-200">
                  <img
                    src={selectedNFT.nftImageUrl || generateNFTImageUrl(selectedNFT)}
                    alt={`NFT for Guarantee #${selectedNFT.id}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = generateNFTImageUrl(selectedNFT);
                    }}
                  />
                </div>
                
                {/* NFT Details */}
                <div className="space-y-4">
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900 mb-2">
                      Guarantee Details
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Principal:</span>
                        <PYUSDAmount amount={formatPYUSD(selectedNFT.principal)} size="sm" />
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Status:</span>
                        <span className="font-medium">{getStatusText(selectedNFT.status)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">NFT ID:</span>
                        <span className="font-medium">#{selectedNFT.gnfId}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">TTS:</span>
                        <span className="font-medium">{Math.round(selectedNFT.tts / 3600)}h</span>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900 mb-2">
                      Blockchain Info
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="text-gray-600">Recipient:</span>
                        <div className="font-mono text-xs bg-gray-100 p-2 rounded mt-1 break-all">
                          {selectedNFT.recipient}
                        </div>
                      </div>
                      {selectedNFT.nftMetadataCid && (
                        <div>
                          <span className="text-gray-600">IPFS Metadata:</span>
                          <div className="font-mono text-xs bg-gray-100 p-2 rounded mt-1 break-all">
                            {selectedNFT.nftMetadataCid}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex space-x-3 pt-4">
                    {selectedNFT.nftMetadataCid && (
                      <a
                        href={`https://gateway.lighthouse.storage/ipfs/${selectedNFT.nftMetadataCid}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 btn-secondary text-center flex items-center justify-center"
                      >
                        <ArrowTopRightOnSquareIcon className="w-4 h-4 mr-2" />
                        View Metadata
                      </a>
                    )}
                    <button
                      onClick={() => {
                        const imageUrl = selectedNFT.nftImageUrl || generateNFTImageUrl(selectedNFT);
                        window.open(imageUrl, '_blank');
                      }}
                      className="flex-1 btn-primary text-center flex items-center justify-center"
                    >
                      <PhotoIcon className="w-4 h-4 mr-2" />
                      Full Size
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
