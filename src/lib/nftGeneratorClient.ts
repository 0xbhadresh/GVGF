import { Guarantee } from '@/types';

// Client-side NFT image generation (without Lighthouse upload)
interface NFTImageData {
  guaranteeId: number;
  principal: string;
  recipient: string;
  tts: number;
  status: number;
  createdAt: string;
}

// Beautiful gradient backgrounds
const gradients = [
  { from: '#667eea', to: '#764ba2' },
  { from: '#f093fb', to: '#f5576c' },
  { from: '#4facfe', to: '#00f2fe' },
  { from: '#43e97b', to: '#38f9d7' },
  { from: '#fa709a', to: '#fee140' },
  { from: '#a8edea', to: '#fed6e3' },
  { from: '#ff9a9e', to: '#fecfef' },
  { from: '#ffecd2', to: '#fcb69f' },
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

export function generateNFTImageUrl(guarantee: Guarantee): string {
  // If we already have an NFT image URL, return it
  if (guarantee.nftImageUrl) {
    return guarantee.nftImageUrl;
  }

  // Generate a beautiful SVG data URL for immediate display
  const gradient = gradients[guarantee.id % gradients.length];
  const status = statusConfig[guarantee.status as keyof typeof statusConfig] || statusConfig[0];
  const principalFormatted = (parseFloat(guarantee.principal) / 1000000).toFixed(2);
  const ttsHours = Math.round(guarantee.tts / 3600);
  
  const svg = `
    <svg width="300" height="300" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bgGradient${guarantee.id}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:${gradient.from};stop-opacity:1" />
          <stop offset="100%" style="stop-color:${gradient.to};stop-opacity:1" />
        </linearGradient>
        <linearGradient id="cardGradient${guarantee.id}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:rgba(255,255,255,0.95);stop-opacity:1" />
          <stop offset="100%" style="stop-color:rgba(255,255,255,0.85);stop-opacity:1" />
        </linearGradient>
        <filter id="shadow${guarantee.id}" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="3" stdDeviation="6" flood-color="rgba(0,0,0,0.1)"/>
        </filter>
      </defs>
      
      <!-- Background -->
      <rect width="300" height="300" fill="url(#bgGradient${guarantee.id})" rx="15" ry="15"/>
      
      <!-- Decorative circles -->
      <circle cx="40" cy="40" r="20" fill="rgba(255,255,255,0.1)" opacity="0.6"/>
      <circle cx="260" cy="60" r="15" fill="rgba(255,255,255,0.1)" opacity="0.4"/>
      <circle cx="60" cy="240" r="18" fill="rgba(255,255,255,0.1)" opacity="0.5"/>
      <circle cx="240" cy="260" r="25" fill="rgba(255,255,255,0.1)" opacity="0.3"/>
      
      <!-- Main card -->
      <rect x="20" y="20" width="260" height="260" rx="15" ry="15" 
            fill="url(#cardGradient${guarantee.id})" filter="url(#shadow${guarantee.id})"/>
      
      <!-- Header -->
      <rect x="35" y="35" width="230" height="45" rx="8" ry="8" 
            fill="${status.bg}" opacity="0.8"/>
      
      <!-- GVGF Logo -->
      <circle cx="55" cy="57" r="15" fill="${status.color}"/>
      <text x="55" y="62" text-anchor="middle" font-family="Arial, sans-serif" 
            font-size="11" font-weight="bold" fill="white">GV</text>
      
      <!-- Title -->
      <text x="80" y="55" font-family="Arial, sans-serif" font-size="12" 
            font-weight="bold" fill="#1F2937">GVGF Guarantee</text>
      <text x="80" y="70" font-family="Arial, sans-serif" font-size="10" 
            fill="#6B7280">#${guarantee.id}</text>
      
      <!-- Status badge -->
      <rect x="210" y="47" width="45" height="16" rx="8" ry="8" 
            fill="${status.color}"/>
      <text x="232" y="57" text-anchor="middle" font-family="Arial, sans-serif" 
            font-size="8" font-weight="bold" fill="white">${status.label.toUpperCase()}</text>
      
      <!-- Principal amount -->
      <text x="150" y="120" text-anchor="middle" font-family="Arial, sans-serif" 
            font-size="22" font-weight="bold" fill="#1F2937">${principalFormatted}</text>
      
      <!-- PYUSD Logo and Text -->
      <image x="127" y="132" width="12" height="12" href="https://cryptologos.cc/logos/paypal-usd-pyusd-logo.png?v=040"/>
      <text x="155" y="144" text-anchor="middle" font-family="Arial, sans-serif" 
            font-size="10" fill="#6B7280">PYUSD</text>
      
      <!-- Details -->
      <line x1="45" y1="160" x2="255" y2="160" stroke="#E5E7EB" stroke-width="1"/>
      
      <!-- Recipient -->
      <text x="45" y="180" font-family="Arial, sans-serif" font-size="9" 
            fill="#6B7280">RECIPIENT</text>
      <text x="45" y="195" font-family="monospace" font-size="10" 
            fill="#1F2937">${guarantee.recipient.slice(0, 6)}...${guarantee.recipient.slice(-4)}</text>
      
      <!-- TTS -->
      <text x="45" y="215" font-family="Arial, sans-serif" font-size="9" 
            fill="#6B7280">TIME TO SETTLEMENT</text>
      <text x="45" y="230" font-family="Arial, sans-serif" font-size="10" 
            fill="#1F2937">${ttsHours} hours</text>
      
      <!-- Created date -->
      <text x="45" y="250" font-family="Arial, sans-serif" font-size="9" 
            fill="#6B7280">CREATED</text>
      <text x="45" y="265" font-family="Arial, sans-serif" font-size="10" 
            fill="#1F2937">${new Date().toLocaleDateString()}</text>
      
      <!-- Decorative elements -->
      <path d="M240 170 L255 180 L240 190 L255 200 L240 210" 
            stroke="${status.color}" stroke-width="1.5" fill="none" opacity="0.3"/>
      
      <!-- NFT indicator -->
      <rect x="210" y="210" width="45" height="45" rx="4" ry="4" 
            fill="#F3F4F6" stroke="#E5E7EB" stroke-width="1"/>
      <text x="232" y="235" text-anchor="middle" font-family="Arial, sans-serif" 
            font-size="8" fill="#6B7280">NFT</text>
      <text x="232" y="245" text-anchor="middle" font-family="Arial, sans-serif" 
            font-size="6" fill="#6B7280">#${guarantee.gnfId}</text>
    </svg>
  `;
  
  // Convert SVG to data URL
  const svgBlob = new Blob([svg], { type: 'image/svg+xml' });
  return URL.createObjectURL(svgBlob);
}

export function generateNFTPreview(guarantee: Guarantee): string {
  // Generate a smaller preview version
  const gradient = gradients[guarantee.id % gradients.length];
  const status = statusConfig[guarantee.status as keyof typeof statusConfig] || statusConfig[0];
  const principalFormatted = (parseFloat(guarantee.principal) / 1000000).toFixed(2);
  
  const svg = `
    <svg width="120" height="120" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bgGradientSmall${guarantee.id}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:${gradient.from};stop-opacity:1" />
          <stop offset="100%" style="stop-color:${gradient.to};stop-opacity:1" />
        </linearGradient>
      </defs>
      
      <!-- Background -->
      <rect width="120" height="120" fill="url(#bgGradientSmall${guarantee.id})" rx="8" ry="8"/>
      
      <!-- Card -->
      <rect x="8" y="8" width="104" height="104" rx="6" ry="6" 
            fill="rgba(255,255,255,0.9)"/>
      
      <!-- Logo -->
      <circle cx="25" cy="25" r="8" fill="${status.color}"/>
      <text x="25" y="28" text-anchor="middle" font-family="Arial, sans-serif" 
            font-size="6" font-weight="bold" fill="white">GV</text>
      
      <!-- ID -->
      <text x="40" y="22" font-family="Arial, sans-serif" font-size="8" 
            font-weight="bold" fill="#1F2937">#${guarantee.id}</text>
      <text x="40" y="32" font-family="Arial, sans-serif" font-size="6" 
            fill="#6B7280">${status.label}</text>
      
      <!-- Amount -->
      <text x="60" y="55" text-anchor="middle" font-family="Arial, sans-serif" 
            font-size="14" font-weight="bold" fill="#1F2937">${principalFormatted}</text>
      
      <!-- PYUSD Logo and Text -->
      <image x="42" y="60" width="8" height="8" href="https://cryptologos.cc/logos/paypal-usd-pyusd-logo.png?v=040"/>
      <text x="65" y="71" text-anchor="middle" font-family="Arial, sans-serif" 
            font-size="6" fill="#6B7280">PYUSD</text>
      
      <!-- NFT indicator -->
      <rect x="85" y="85" width="25" height="25" rx="3" ry="3" 
            fill="#F3F4F6" stroke="#E5E7EB" stroke-width="0.5"/>
      <text x="97" y="95" text-anchor="middle" font-family="Arial, sans-serif" 
            font-size="6" fill="#6B7280">NFT</text>
      <text x="97" y="103" text-anchor="middle" font-family="Arial, sans-serif" 
            font-size="5" fill="#6B7280">#${guarantee.gnfId}</text>
    </svg>
  `;
  
  const svgBlob = new Blob([svg], { type: 'image/svg+xml' });
  return URL.createObjectURL(svgBlob);
}
