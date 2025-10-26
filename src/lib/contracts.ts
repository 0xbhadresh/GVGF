export const CONTRACTS = {
  ROSE_ENGINE: '0x496a7d795c4E37b6CD50a8b403537e6e5847ce58' as const,
  SETTLEMENT_ESCROW: '0xCc4a50E8615627a4A63f2f1395D747402b0c68fb' as const,
  GUARANTEE_NFT: '0xE2736bD9995B5f3A5c86c5CE3b7394eBe1642f01' as const,
  PYUSD: '0xCaC524BcA292aaade2DF8A05cC58F0a65B1B3bB9' as const, // Sepolia PYUSD
} as const;

export const ROSE_ENGINE_ABI = [
  {
    inputs: [
      { name: 'principal', type: 'uint256' },
      { name: 'ttsSeconds', type: 'uint256' },
      { name: 'priceId', type: 'bytes32' }
    ],
    name: 'calculatePremium',
    outputs: [
      { name: 'sgp', type: 'uint256' },
      { name: 'trancheA', type: 'uint256' },
      { name: 'trancheB', type: 'uint256' },
      { name: 'fxRate', type: 'uint256' }
    ],
    stateMutability: 'view',
    type: 'function'
  },
  {
    inputs: [{ name: 'priceId', type: 'bytes32' }],
    name: 'getFX',
    outputs: [{ name: 'rateScaled', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function'
  }
] as const;

export const SETTLEMENT_ESCROW_ABI = [
  {
    inputs: [
      { name: 'recipient', type: 'address' },
      { name: 'principal', type: 'uint256' },
      { name: 'ttsSeconds', type: 'uint256' },
      { name: 'fxPriceId', type: 'bytes32' },
      { name: 'metadata', type: 'string' }
    ],
    name: 'initiateGuarantee',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'nonpayable',
    type: 'function'
  },
  {
    inputs: [{ name: 'guaranteeId', type: 'uint256' }],
    name: 'checkTimeAndExecuteSettlement',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function'
  },
  {
    inputs: [{ name: 'guaranteeId', type: 'uint256' }],
    name: 'triggerMINClaimPayout',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function'
  },
  {
    inputs: [{ name: 'guaranteeId', type: 'uint256' }],
    name: 'reclaimTranches',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function'
  },
  {
    inputs: [{ name: 'id', type: 'uint256' }],
    name: 'getGuarantee',
    outputs: [
      { name: 'payer', type: 'address' },
      { name: 'recipient', type: 'address' },
      { name: 'principal', type: 'uint256' },
      { name: 'sgp', type: 'uint256' },
      { name: 'trancheA', type: 'uint256' },
      { name: 'trancheB', type: 'uint256' },
      { name: 'startTime', type: 'uint256' },
      { name: 'tts', type: 'uint256' },
      { name: 'fxPriceId', type: 'bytes32' },
      { name: 'lockedFxRate', type: 'uint256' },
      { name: 'gnfId', type: 'uint256' },
      { name: 'status', type: 'uint8' }
    ],
    stateMutability: 'view',
    type: 'function'
  },
  {
    inputs: [],
    name: 'nextGuaranteeId',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function'
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: 'id', type: 'uint256' },
      { indexed: true, name: 'payer', type: 'address' },
      { indexed: true, name: 'recipient', type: 'address' },
      { indexed: false, name: 'principal', type: 'uint256' },
      { indexed: false, name: 'sgp', type: 'uint256' },
      { indexed: false, name: 'gnfId', type: 'uint256' },
      { indexed: false, name: 'fxPriceId', type: 'bytes32' },
      { indexed: false, name: 'lockedFxRate', type: 'uint256' }
    ],
    name: 'GuaranteeInitiated',
    type: 'event'
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: 'id', type: 'uint256' },
      { indexed: true, name: 'recipient', type: 'address' },
      { indexed: false, name: 'payout', type: 'uint256' },
      { indexed: false, name: 'trancheADrawn', type: 'uint256' }
    ],
    name: 'SettlementExecuted',
    type: 'event'
  }
] as const;

export const GUARANTEE_NFT_ABI = [
  {
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'metadata', type: 'string' }
    ],
    name: 'mint',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'nonpayable',
    type: 'function'
  },
  {
    inputs: [{ name: 'tokenId', type: 'uint256' }],
    name: 'tokenMetadata',
    outputs: [{ name: '', type: 'string' }],
    stateMutability: 'view',
    type: 'function'
  },
  {
    inputs: [{ name: 'tokenId', type: 'uint256' }],
    name: 'ownerOf',
    outputs: [{ name: '', type: 'address' }],
    stateMutability: 'view',
    type: 'function'
  }
] as const;

export const ERC20_ABI = [
  {
    inputs: [{ name: 'account', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function'
  },
  {
    inputs: [
      { name: 'spender', type: 'address' },
      { name: 'amount', type: 'uint256' }
    ],
    name: 'approve',
    outputs: [{ name: '', type: 'bool' }],
    stateMutability: 'nonpayable',
    type: 'function'
  },
  {
    inputs: [
      { name: 'owner', type: 'address' },
      { name: 'spender', type: 'address' }
    ],
    name: 'allowance',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function'
  },
  {
    inputs: [],
    name: 'decimals',
    outputs: [{ name: '', type: 'uint8' }],
    stateMutability: 'view',
    type: 'function'
  }
] as const;

// Common Pyth price IDs for major FX pairs
export const PYTH_PRICE_IDS = {
  'USD/EUR': '0xc1da1b73d7f01e7ddd54b3766cf7fcd644395ad14f70aa706ec5384c59e76692',
  'USD/GBP': '0xc1da1b73d7f01e7ddd54b3766cf7fcd644395ad14f70aa706ec5384c59e76692',
  'USD/JPY': '0xc1da1b73d7f01e7ddd54b3766cf7fcd644395ad14f70aa706ec5384c59e76692',
  'USD/CHF': '0xc1da1b73d7f01e7ddd54b3766cf7fcd644395ad14f70aa706ec5384c59e76692',
} as const;
