import lighthouse from '@lighthouse-web3/sdk';
import { Guarantee } from '@/types';

// Lighthouse API key - should be in environment variables
const LIGHTHOUSE_API_KEY = process.env.NEXT_PUBLIC_LIGHTHOUSE_API_KEY || 'a4aa73c0.f9a74e598000407994d3d252b47d01b5';

// Validate API key format
function validateAPIKey(apiKey: string): boolean {
  // Lighthouse API keys are typically in format: xxxxxxxx.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
  const apiKeyPattern = /^[a-f0-9]{8}\.[a-f0-9]{32}$/i;
  return apiKeyPattern.test(apiKey);
}

// Check if API key is valid
function checkAPIKey(): void {
  if (!LIGHTHOUSE_API_KEY) {
    throw new Error('Lighthouse API key is not configured. Please set NEXT_PUBLIC_LIGHTHOUSE_API_KEY environment variable.');
  }
  
  if (!validateAPIKey(LIGHTHOUSE_API_KEY)) {
    console.warn('⚠️ Lighthouse API key format appears invalid. Expected format: xxxxxxxx.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx');
  }
}

interface NFTImageData {
  guaranteeId: number;
  principal: string;
  recipient: string;
  tts: number;
  status: number;
  createdAt: string;
}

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
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
          <feMerge> 
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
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

export async function svgToBlob(svgString: string): Promise<Blob> {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const img = new Image();
    
    canvas.width = 400;
    canvas.height = 400;
    
    img.onload = () => {
      ctx.drawImage(img, 0, 0);
      canvas.toBlob((blob) => {
        resolve(blob!);
      }, 'image/png', 1.0);
    };
    
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(svgBlob);
    img.src = url;
  });
}

export async function uploadNFTImage(guarantee: Guarantee): Promise<string | null> {
  try {
    // Validate API key before attempting upload
    checkAPIKey();
    const nftData: NFTImageData = {
      guaranteeId: guarantee.id,
      principal: guarantee.principal,
      recipient: guarantee.recipient,
      tts: guarantee.tts,
      status: guarantee.status,
      createdAt: new Date().toISOString(),
    };
    
    const svgString = generateNFTSVG(nftData);
    const imageBlob = await svgToBlob(svgString);
    
    // Create a File object for Lighthouse upload
    const file = new File([imageBlob], `guarantee-${guarantee.id}.png`, {
      type: 'image/png',
    });
    
    // Upload to Lighthouse
    console.log('Uploading image to Lighthouse...');
    const uploadResponse = await lighthouse.upload([file], LIGHTHOUSE_API_KEY);
    
    console.log('Image upload response:', uploadResponse);
    
    if (uploadResponse?.data?.Hash) {
      console.log('✅ Image uploaded successfully. CID:', uploadResponse.data.Hash);
      return uploadResponse.data.Hash;
    } else {
      console.error('❌ Image upload failed - no hash in response:', uploadResponse);
      throw new Error('Image upload failed - no CID returned');
    }
  } catch (error) {
    console.error('Error uploading NFT image:', error);
    return null;
  }
}

export function getIPFSUrl(hash: string): string {
  return `https://gateway.lighthouse.storage/ipfs/${hash}`;
}

async function uploadMetadataWithRetry(metadata: object, guaranteeId: number, maxRetries: number = 3): Promise<string | null> {
  // Validate API key before attempting upload
  checkAPIKey();
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`📄 Uploading metadata (attempt ${attempt}/${maxRetries})...`);
      
      const metadataBlob = new Blob([JSON.stringify(metadata, null, 2)], {
        type: 'application/json',
      });
      const metadataFile = new File([metadataBlob], `guarantee-${guaranteeId}-metadata.json`, {
        type: 'application/json',
      });
      
      const metadataResponse = await lighthouse.upload([metadataFile], LIGHTHOUSE_API_KEY);
      
      if (metadataResponse?.data?.Hash) {
        console.log('✅ Metadata uploaded successfully. CID:', metadataResponse.data.Hash);
        return metadataResponse.data.Hash;
      } else {
        console.warn(`⚠️ Attempt ${attempt} failed - no hash in response:`, metadataResponse);
        if (attempt === maxRetries) {
          throw new Error('Metadata upload failed - no CID returned after all retries');
        }
      }
    } catch (error) {
      console.error(`❌ Attempt ${attempt} failed:`, error);
      if (attempt === maxRetries) {
        throw error;
      }
      // Wait before retry (exponential backoff)
      await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
    }
  }
  return null;
}

export async function generateAndUploadNFT(guarantee: Guarantee): Promise<{
  cid: string | null;
  imageUrl: string | null;
  metadata: object;
}> {
  try {
    console.log('🚀 Starting NFT generation for guarantee:', guarantee.id);
    
    // Generate and upload the image
    console.log('📸 Generating and uploading NFT image...');
    const imageCID = await uploadNFTImage(guarantee);
    
    if (!imageCID) {
      throw new Error('Failed to upload NFT image');
    }
    
    const imageUrl = getIPFSUrl(imageCID);
    console.log('🖼️ Image URL generated:', imageUrl);
    
    // Create NFT metadata
    const metadata = {
      name: `GVGF Guarantee #${guarantee.id}`,
      description: `Settlement guarantee for ${(parseFloat(guarantee.principal) / 1000000).toFixed(2)} PYUSD with ${Math.round(guarantee.tts / 3600)}h TTS`,
      image: imageUrl,
      external_url: `https://gvgf.app/guarantee/${guarantee.id}`,
      attributes: [
        {
          trait_type: 'Principal Amount',
          value: `${(parseFloat(guarantee.principal) / 1000000).toFixed(2)} PYUSD`,
        },
        {
          trait_type: 'Status',
          value: statusConfig[guarantee.status as keyof typeof statusConfig]?.label || 'Unknown',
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
      },
    };
    
    // Upload metadata to IPFS with retry mechanism
    let metadataCID: string | null = null;
    try {
      metadataCID = await uploadMetadataWithRetry(metadata, guarantee.id);
    } catch (metadataError) {
      console.error('❌ Error uploading metadata after all retries:', metadataError);
      // Continue without metadata CID - the image was uploaded successfully
      metadataCID = null;
    }
    
    // Log final results
    console.log('🎉 NFT generation completed:');
    console.log('  - Image CID:', imageCID);
    console.log('  - Image URL:', imageUrl);
    console.log('  - Metadata CID:', metadataCID || 'Failed to upload');
    console.log('  - Metadata URL:', metadataCID ? getIPFSUrl(metadataCID) : 'N/A');

    return {
      cid: metadataCID || null,
      imageUrl,
      metadata,
    };
  } catch (error) {
    console.error('Error generating NFT:', error);
    return {
      cid: null,
      imageUrl: null,
      metadata: {},
    };
  }
}

// Debug function to test metadata upload specifically
export async function debugMetadataUpload(guarantee: Guarantee): Promise<{
  success: boolean;
  cid: string | null;
  error: string | null;
  details: any;
}> {
  try {
    console.log('🔍 Debug: Testing metadata upload for guarantee:', guarantee.id);
    
    // Check API key
    checkAPIKey();
    console.log('✅ API key validation passed');
    
    // Create test metadata
    const metadata = {
      name: `GVGF Guarantee #${guarantee.id}`,
      description: `Test metadata upload for guarantee ${guarantee.id}`,
      image: 'https://example.com/test.png',
      attributes: [
        { trait_type: 'Test', value: 'Debug Upload' }
      ]
    };
    
    console.log('📄 Test metadata created:', metadata);
    
    // Try upload with detailed logging
    const cid = await uploadMetadataWithRetry(metadata, guarantee.id, 1);
    
    return {
      success: !!cid,
      cid,
      error: null,
      details: { metadata, apiKey: LIGHTHOUSE_API_KEY.slice(0, 8) + '...' }
    };
  } catch (error: any) {
    console.error('🔍 Debug: Metadata upload failed:', error);
    return {
      success: false,
      cid: null,
      error: error.message || 'Unknown error',
      details: { apiKey: LIGHTHOUSE_API_KEY.slice(0, 8) + '...' }
    };
  }
}
