export enum GuaranteeStatus {
  NONE = 0,
  INITIATED = 1,
  ACTIVE = 2,
  SETTLED = 3,
  MIN_CLAIM_PAID = 4,
  REFUNDED = 5,
  DISPUTED = 6,
}

export interface Guarantee {
  id: number;
  payer: string;
  recipient: string;
  principal: string;
  sgp: string;
  trancheA: string;
  trancheB: string;
  startTime: number;
  tts: number;
  fxPriceId: string;
  lockedFxRate: string;
  gnfId: number;
  status: GuaranteeStatus;
  nftImageUrl?: string;
  nftMetadataCid?: string;
}

export interface PremiumCalculation {
  sgp: bigint;
  trancheA: bigint;
  trancheB: bigint;
  fxRate: bigint;
}

export interface DashboardMetrics {
  totalGuarantees: number;
  activeGuarantees: number;
  settledGuarantees: number;
  totalPYUSDLocked: bigint;
  totalSGPPaid: bigint;
  totalFXExposure: bigint;
}

export interface GuaranteeFormData {
  recipient: string;
  principal: string;
  ttsHours: number;
  fxPair: string;
  metadata: string;
}

export interface FXRateData {
  timestamp: number;
  rate: number;
  pair: string;
}

export interface NotificationData {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: number;
  guaranteeId?: number;
}
