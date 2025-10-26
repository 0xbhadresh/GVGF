import { Guarantee } from '@/types';

interface NFTImageData {
  guaranteeId: number;
  principal: string;
  recipient: string;
  tts: number;
  status: number;
  createdAt: string;
}

// Status colors and labels
const statusConfig = {
  0: { color: '#6B7280', label: 'None', bg: '#F3F4F6' },
  1: { color: '#3B82F6', label: 'Initiated', bg: '#EFF6FF' },
  2: { color: '#10B981', label: 'Active', bg: '#ECFDF5' },
  3: { color: '#8B5CF6', label: 'Settled', bg: '#F3E8FF' },
  4: { color: '#F59E0B', label: 'MIN Claim Paid', bg: '#FFFBEB' },
  5: { color: '#EF4444', label: 'Refunded', bg: '#FEF2F2' },
  6: { color: '#DC2626', label: 'Disputed', bg: '#FEF2F2' },
};

// Generate beautiful gradient backgrounds
const gradients = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
  'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
  'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
];

export function generateNFTSVG(data: NFTImageData): string {
  const gradient = gradients[data.guaranteeId % gradients.length];
  const status = statusConfig[data.status as keyof typeof statusConfig] || statusConfig[0];
  const principalFormatted = (parseFloat(data.principal) / 1000000).toFixed(2);
  const ttsHours = Math.round(data.tts / 3600);
  
  return `
    <svg width="400" height="400" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bgGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" />
        </linearGradient>
        <linearGradient id="cardGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:rgba(255,255,255,0.95);stop-opacity:1" />
          <stop offset="100%" style="stop-color:rgba(255,255,255,0.85);stop-opacity:1" />
        </linearGradient>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="4" stdDeviation="8" flood-color="rgba(0,0,0,0.1)"/>
        </filter>
      </defs>
      
      <!-- Background -->
      <rect width="400" height="400" fill="url(#bgGradient)"/>
      
      <!-- Decorative circles -->
      <circle cx="50" cy="50" r="30" fill="rgba(255,255,255,0.1)" opacity="0.6"/>
      <circle cx="350" cy="80" r="20" fill="rgba(255,255,255,0.1)" opacity="0.4"/>
      <circle cx="80" cy="320" r="25" fill="rgba(255,255,255,0.1)" opacity="0.5"/>
      <circle cx="320" cy="350" r="35" fill="rgba(255,255,255,0.1)" opacity="0.3"/>
      
      <!-- Main card -->
      <rect x="30" y="30" width="340" height="340" rx="20" ry="20" 
            fill="url(#cardGradient)" filter="url(#shadow)"/>
      
      <!-- Header -->
      <rect x="50" y="50" width="300" height="60" rx="10" ry="10" 
            fill="${status.bg}" opacity="0.8"/>
      
      <!-- GVGF Logo -->
      <circle cx="80" cy="80" r="20" fill="${status.color}"/>
      <text x="80" y="87" text-anchor="middle" font-family="Arial, sans-serif" 
            font-size="14" font-weight="bold" fill="white">GV</text>
      
      <!-- Title -->
      <text x="110" y="75" font-family="Arial, sans-serif" font-size="16" 
            font-weight="bold" fill="#1F2937">GVGF Guarantee</text>
      <text x="110" y="95" font-family="Arial, sans-serif" font-size="14" 
            fill="#6B7280">#${data.guaranteeId}</text>
      
      <!-- Status badge -->
      <rect x="280" y="65" width="60" height="20" rx="10" ry="10" 
            fill="${status.color}"/>
      <text x="310" y="78" text-anchor="middle" font-family="Arial, sans-serif" 
            font-size="10" font-weight="bold" fill="white">${status.label.toUpperCase()}</text>
      
      <!-- Principal amount -->
      <text x="200" y="150" text-anchor="middle" font-family="Arial, sans-serif" 
            font-size="28" font-weight="bold" fill="#1F2937">${principalFormatted}</text>
      
      <!-- PYUSD Logo and Text -->
      <image x="172" y="167" width="16" height="16" href="https://cryptologos.cc/logos/paypal-usd-pyusd-logo.png?v=040"/>
      <text x="200" y="179" text-anchor="middle" font-family="Arial, sans-serif" 
            font-size="14" fill="#6B7280">PYUSD</text>
      
      <!-- Details -->
      <line x1="60" y1="200" x2="340" y2="200" stroke="#E5E7EB" stroke-width="1"/>
      
      <!-- Recipient -->
      <text x="60" y="230" font-family="Arial, sans-serif" font-size="12" 
            fill="#6B7280">RECIPIENT</text>
      <text x="60" y="250" font-family="monospace" font-size="14" 
            fill="#1F2937">${data.recipient.slice(0, 6)}...${data.recipient.slice(-4)}</text>
      
      <!-- TTS -->
      <text x="60" y="280" font-family="Arial, sans-serif" font-size="12" 
            fill="#6B7280">TIME TO SETTLEMENT</text>
      <text x="60" y="300" font-family="Arial, sans-serif" font-size="14" 
            fill="#1F2937">${ttsHours} hours</text>
      
      <!-- Created date -->
      <text x="60" y="330" font-family="Arial, sans-serif" font-size="12" 
            fill="#6B7280">CREATED</text>
      <text x="60" y="350" font-family="Arial, sans-serif" font-size="14" 
            fill="#1F2937">${new Date(data.createdAt).toLocaleDateString()}</text>
      
      <!-- Decorative elements -->
      <path d="M320 220 L340 240 L320 260 L340 280 L320 300" 
            stroke="${status.color}" stroke-width="2" fill="none" opacity="0.3"/>
      
      <!-- QR code placeholder -->
      <rect x="280" y="280" width="60" height="60" rx="5" ry="5" 
            fill="#F3F4F6" stroke="#E5E7EB" stroke-width="1"/>
      <text x="310" y="315" text-anchor="middle" font-family="Arial, sans-serif" 
            font-size="10" fill="#6B7280">NFT</text>
    </svg>
  `;
}

// Convert SVG to data URL (base64)
export function svgToDataUrl(svgString: string): string {
  const base64 = btoa(unescape(encodeURIComponent(svgString)));
  return `data:image/svg+xml;base64,${base64}`;
}

// Generate NFT metadata with fallback image
export function generateNFTMetadataWithFallback(guarantee: Guarantee): {
  imageDataUrl: string;
  metadata: object;
} {
  const nftData: NFTImageData = {
    guaranteeId: Number(guarantee.id),
    principal: guarantee.principal,
    recipient: guarantee.recipient,
    tts: Number(guarantee.tts),
    status: Number(guarantee.status),
    createdAt: new Date().toISOString(),
  };
  
  const svgString = generateNFTSVG(nftData);
  const imageDataUrl = svgToDataUrl(svgString);
  
  const metadata = {
    name: `GVGF Guarantee #${guarantee.id}`,
    description: `Settlement guarantee for ${(parseFloat(guarantee.principal) / 1000000).toFixed(2)} PYUSD with ${Math.round(guarantee.tts / 3600)}h TTS`,
    image: imageDataUrl, // Use data URL as fallback
    external_url: `https://gvgf.app/guarantee/${guarantee.id}`,
    attributes: [
      {
        trait_type: 'Principal Amount',
        value: `${(parseFloat(guarantee.principal) / 1000000).toFixed(2)} PYUSD`,
      },
      {
        trait_type: 'Status',
        value: statusConfig[Number(guarantee.status) as keyof typeof statusConfig]?.label || 'Unknown',
      },
      {
        trait_type: 'Time to Settlement',
        value: `${Math.round(guarantee.tts / 3600)} hours`,
      },
      {
        trait_type: 'Recipient',
        value: guarantee.recipient,
      },
      {
        trait_type: 'Created Date',
        value: new Date().toISOString().split('T')[0],
      },
    ],
    properties: {
      guaranteeId: guarantee.id,
      principal: guarantee.principal,
      sgp: guarantee.sgp,
      trancheA: guarantee.trancheA,
      trancheB: guarantee.trancheB,
      fxPriceId: guarantee.fxPriceId,
      lockedFxRate: guarantee.lockedFxRate,
      storage: 'local', // Indicate this is stored locally, not on IPFS
    },
  };
  
  return {
    imageDataUrl,
    metadata
  };
}

// Alternative IPFS services (free tiers)
export const alternativeIPFSServices = {
  pinata: {
    name: 'Pinata',
    url: 'https://api.pinata.cloud',
    docs: 'https://docs.pinata.cloud/',
    freeTier: '1GB'
  },
  nftStorage: {
    name: 'NFT.Storage',
    url: 'https://nft.storage',
    docs: 'https://nft.storage/docs/',
    freeTier: '31GB'
  },
  web3Storage: {
    name: 'Web3.Storage',
    url: 'https://web3.storage',
    docs: 'https://web3.storage/docs/',
    freeTier: '5GB'
  },
  infura: {
    name: 'Infura IPFS',
    url: 'https://infura.io/product/ipfs',
    docs: 'https://docs.infura.io/infura/networks/ipfs',
    freeTier: '5GB'
  }
};

// Check if Lighthouse is available
export async function checkLighthouseStatus(apiKey: string): Promise<{
  available: boolean;
  error?: string;
  alternatives: typeof alternativeIPFSServices;
}> {
  try {
    // Try to import lighthouse dynamically
    const lighthouse = await import('@lighthouse-web3/sdk');
    
    // Test with a small upload
    const testData = new Uint8Array(Buffer.from('test', 'utf8'));
    await lighthouse.default.uploadBuffer(testData, apiKey);
    
    return {
      available: true,
      alternatives: alternativeIPFSServices
    };
  } catch (error: any) {
    return {
      available: false,
      error: error.message || 'Lighthouse unavailable',
      alternatives: alternativeIPFSServices
    };
  }
}
