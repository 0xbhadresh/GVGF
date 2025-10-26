// GraphQL response types based on the schema

export interface GuaranteeNFT {
  id: string;
  owner: string;
  metadata: string;
}

export interface SettlementEvent {
  id: string;
  action: string;
  timestamp: string;
  guarantee?: {
    id: string;
    payer: string;
    recipient: string;
  };
}

export interface PYUSDFlow {
  id: string;
  from: string;
  to: string;
  amount: string;
  timestamp: string;
  guarantee?: {
    id: string;
    status: string;
  };
}

export interface FXRate {
  id: string;
  price: string;
  timestamp: string;
  guarantee?: {
    id: string;
    payer: string;
    recipient: string;
  };
}

export interface Guarantee {
  id: string;
  payer: string;
  recipient: string;
  principal: string;
  sgp: string;
  trancheA: string;
  trancheB: string;
  tts: string;
  fxRate: string;
  status: string;
  tokenId: string;
  createdAt: string;
  settledAt?: string;
  nft?: GuaranteeNFT;
  settlementEvents?: SettlementEvent[];
  pyusdFlows?: PYUSDFlow[];
  fxRates?: FXRate[];
}

// Blockchain event types
export interface GuaranteeInitiated {
  id: string;
  internal_id: string;
  payer: string;
  recipient: string;
  principal: string;
  sgp: string;
  gnfId: string;
  fxPriceId: string;
  lockedFxRate: string;
  blockNumber: string;
  blockTimestamp: string;
  transactionHash: string;
}

export interface SettlementExecuted {
  id: string;
  internal_id: string;
  recipient: string;
  payout: string;
  trancheADrawn: string;
  blockNumber: string;
  blockTimestamp: string;
  transactionHash: string;
}

export interface MINClaimPaid {
  id: string;
  internal_id: string;
  payer: string;
  refundAmount: string;
  blockNumber: string;
  blockTimestamp: string;
  transactionHash: string;
}

export interface ReclaimedTranches {
  id: string;
  internal_id: string;
  payer: string;
  amountReturned: string;
  blockNumber: string;
  blockTimestamp: string;
  transactionHash: string;
}

// Query response types
export interface GetUserGuaranteesResponse {
  guaranteesAsPayer: Guarantee[];
  guaranteesAsRecipient: Guarantee[];
}

export interface GetGuaranteeByIdResponse {
  guarantee: Guarantee | null;
}

export interface GetRecentGuaranteesResponse {
  guarantees: Guarantee[];
}

export interface GetGuaranteeStatsResponse {
  guarantees: Array<{
    id: string;
    status: string;
    principal: string;
    sgp: string;
    createdAt: string;
  }>;
}

export interface GetSettlementEventsResponse {
  settlementEvents: SettlementEvent[];
}

export interface GetPYUSDFlowsResponse {
  pyusdFlowsFrom: PYUSDFlow[];
  pyusdFlowsTo: PYUSDFlow[];
}

export interface GetFXRatesResponse {
  fxrates: FXRate[];
}

export interface GetUserNFTsResponse {
  guaranteeNFTs: Array<{
    id: string;
    owner: string;
    metadata: string;
    guarantee: {
      id: string;
      status: string;
      principal: string;
      recipient: string;
      payer: string;
    };
  }>;
}

export interface SearchGuaranteesResponse {
  guarantees: Guarantee[];
}

export interface GetBlockchainEventsResponse {
  guaranteeInitiateds: GuaranteeInitiated[];
  settlementExecuteds: SettlementExecuted[];
}

// Utility types for filtering and searching
export interface GuaranteeFilters {
  status?: string;
  minPrincipal?: string;
  maxPrincipal?: string;
  payer?: string;
  recipient?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface PaginationParams {
  first: number;
  skip?: number;
}

// Status enums
export enum GuaranteeStatus {
  PENDING = 'Pending',
  SETTLED = 'Settled',
  CLAIMED = 'Claimed'
}

export enum SettlementAction {
  INITIATED = 'Initiated',
  SETTLED = 'Settled',
  CLAIMED = 'Claimed'
}

// Utility functions for type conversion
export const formatGuaranteeAmount = (amount: string): number => {
  return parseFloat(amount) / 1e6; // Assuming PYUSD has 6 decimals
};

export const formatFXRate = (rate: string): number => {
  return parseFloat(rate) / 1e8; // Assuming 8 decimal places for FX rates
};

export const formatTimestamp = (timestamp: string): Date => {
  return new Date(parseInt(timestamp) * 1000);
};
