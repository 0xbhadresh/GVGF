import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { formatUnits, parseUnits } from 'viem';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPYUSD(amount: bigint | string, decimals = 6): string {
  const bigintAmount = typeof amount === 'string' ? BigInt(amount) : amount;
  return formatUnits(bigintAmount, decimals);
}

export function parsePYUSD(amount: string, decimals = 6): bigint {
  return parseUnits(amount, decimals);
}

export function formatFXRate(rate: bigint | string): string {
  // Assuming rate is scaled by 1e8
  const bigintRate = typeof rate === 'string' ? BigInt(rate) : rate;
  return formatUnits(bigintRate, 8);
}

export function formatTimeRemaining(startTime: number, tts: number): string {
  const now = Math.floor(Date.now() / 1000);
  const endTime = startTime + tts;
  const remaining = endTime - now;

  if (remaining <= 0) {
    return 'Expired';
  }

  const days = Math.floor(remaining / 86400);
  const hours = Math.floor((remaining % 86400) / 3600);
  const minutes = Math.floor((remaining % 3600) / 60);

  if (days > 0) {
    return `${days}d ${hours}h`;
  } else if (hours > 0) {
    return `${hours}h ${minutes}m`;
  } else {
    return `${minutes}m`;
  }
}

export function getStatusColor(status: number): string {
  switch (status) {
    case 0: // NONE
      return 'text-gray-500 bg-gray-100';
    case 1: // INITIATED
      return 'text-blue-600 bg-blue-100';
    case 2: // ACTIVE
      return 'text-green-600 bg-green-100';
    case 3: // SETTLED
      return 'text-purple-600 bg-purple-100';
    case 4: // MIN_CLAIM_PAID
      return 'text-orange-600 bg-orange-100';
    case 5: // REFUNDED
      return 'text-yellow-600 bg-yellow-100';
    case 6: // DISPUTED
      return 'text-red-600 bg-red-100';
    default:
      return 'text-gray-500 bg-gray-100';
  }
}

export function getStatusText(status: number): string {
  switch (status) {
    case 0:
      return 'None';
    case 1:
      return 'Initiated';
    case 2:
      return 'Active';
    case 3:
      return 'Settled';
    case 4:
      return 'MIN Claim Paid';
    case 5:
      return 'Refunded';
    case 6:
      return 'Disputed';
    default:
      return 'Unknown';
  }
}

export function shortenAddress(address: string, chars = 4): string {
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
}

export function calculateProgress(startTime: number, tts: number): number {
  const now = Math.floor(Date.now() / 1000);
  const elapsed = now - startTime;
  const progress = Math.min((elapsed / tts) * 100, 100);
  return Math.max(progress, 0);
}

export function canSettle(startTime: number, tts: number): boolean {
  const now = Math.floor(Date.now() / 1000);
  const endTime = startTime + tts;
  return now >= endTime;
}

export function getSettlementTime(startTime: number, tts: number): Date {
  return new Date((startTime + tts) * 1000);
}

export function generateNFTMetadata(
  guaranteeId: number,
  principal: string,
  recipient: string,
  tts: number
): string {
  return JSON.stringify({
    name: `GVGF Guarantee #${guaranteeId}`,
    description: `Settlement guarantee for ${principal} PYUSD with ${tts / 3600}h TTS`,
    image: `https://api.dicebear.com/7.x/shapes/svg?seed=${guaranteeId}`,
    attributes: [
      { trait_type: 'Principal', value: principal },
      { trait_type: 'Recipient', value: recipient },
      { trait_type: 'TTS Hours', value: tts / 3600 },
      { trait_type: 'Created', value: new Date().toISOString() },
    ],
  });
}
