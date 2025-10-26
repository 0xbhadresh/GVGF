import { gql } from '@apollo/client';

// Fragment for common guarantee fields
export const GUARANTEE_FRAGMENT = gql`
  fragment GuaranteeFields on Guarantee {
    id
    payer
    recipient
    principal
    sgp
    trancheA
    trancheB
    tts
    fxRate
    status
    tokenId
    createdAt
    settledAt
    nft {
      id
      owner
      metadata
    }
  }
`;

// Get all guarantees for a specific user (payer or recipient)
export const GET_USER_GUARANTEES = gql`
  ${GUARANTEE_FRAGMENT}
  query GetUserGuarantees($userAddress: Bytes!) {
    guaranteesAsPayer: guarantees(
      where: { payer: $userAddress }
      orderBy: createdAt
      orderDirection: desc
    ) {
      ...GuaranteeFields
    }
    guaranteesAsRecipient: guarantees(
      where: { recipient: $userAddress }
      orderBy: createdAt
      orderDirection: desc
    ) {
      ...GuaranteeFields
    }
  }
`;

// Get a specific guarantee by ID
export const GET_GUARANTEE_BY_ID = gql`
  ${GUARANTEE_FRAGMENT}
  query GetGuaranteeById($id: ID!) {
    guarantee(id: $id) {
      ...GuaranteeFields
      settlementEvents {
        id
        action
        timestamp
      }
      pyusdFlows {
        id
        from
        to
        amount
        timestamp
      }
      fxRates {
        id
        price
        timestamp
      }
    }
  }
`;

// Get recent guarantees with pagination
export const GET_RECENT_GUARANTEES = gql`
  ${GUARANTEE_FRAGMENT}
  query GetRecentGuarantees($first: Int!, $skip: Int!) {
    guarantees(
      first: $first
      skip: $skip
      orderBy: createdAt
      orderDirection: desc
    ) {
      ...GuaranteeFields
    }
  }
`;

// Get guarantee statistics
export const GET_GUARANTEE_STATS = gql`
  query GetGuaranteeStats {
    guarantees(first: 1000) {
      id
      status
      principal
      sgp
      createdAt
    }
  }
`;

// Get settlement events for a guarantee
export const GET_SETTLEMENT_EVENTS = gql`
  query GetSettlementEvents($guaranteeId: ID!) {
    settlementEvents(
      where: { guarantee: $guaranteeId }
      orderBy: timestamp
      orderDirection: desc
    ) {
      id
      action
      timestamp
      guarantee {
        id
        payer
        recipient
      }
    }
  }
`;

// Get PYUSD flows for a user
export const GET_PYUSD_FLOWS = gql`
  query GetPYUSDFlows($userAddress: Bytes!, $first: Int!) {
    pyusdFlowsFrom: pyusdflows(
      where: { from: $userAddress }
      first: $first
      orderBy: timestamp
      orderDirection: desc
    ) {
      id
      from
      to
      amount
      timestamp
      guarantee {
        id
        status
      }
    }
    pyusdFlowsTo: pyusdflows(
      where: { to: $userAddress }
      first: $first
      orderBy: timestamp
      orderDirection: desc
    ) {
      id
      from
      to
      amount
      timestamp
      guarantee {
        id
        status
      }
    }
  }
`;

// Get FX rates for analysis
export const GET_FX_RATES = gql`
  query GetFXRates($first: Int!) {
    fxrates(
      first: $first
      orderBy: timestamp
      orderDirection: desc
    ) {
      id
      price
      timestamp
      guarantee {
        id
        payer
        recipient
      }
    }
  }
`;

// Get guarantee NFTs for a user
export const GET_USER_NFTS = gql`
  query GetUserNFTs($owner: Bytes!) {
    guaranteeNFTs(
      where: { owner: $owner }
      orderBy: id
      orderDirection: desc
    ) {
      id
      owner
      metadata
      guarantee {
        id
        status
        principal
        recipient
        payer
      }
    }
  }
`;

// Search guarantees by various criteria
export const SEARCH_GUARANTEES = gql`
  ${GUARANTEE_FRAGMENT}
  query SearchGuarantees(
    $status: String
    $minPrincipal: BigInt
    $maxPrincipal: BigInt
    $payer: Bytes
    $recipient: Bytes
    $first: Int!
  ) {
    guarantees(
      where: {
        status: $status
        principal_gte: $minPrincipal
        principal_lte: $maxPrincipal
        payer: $payer
        recipient: $recipient
      }
      first: $first
      orderBy: createdAt
      orderDirection: desc
    ) {
      ...GuaranteeFields
    }
  }
`;

// Get blockchain events for audit trail
export const GET_BLOCKCHAIN_EVENTS = gql`
  query GetBlockchainEvents($first: Int!) {
    guaranteeInitiateds(
      first: $first
      orderBy: blockTimestamp
      orderDirection: desc
    ) {
      id
      internal_id
      payer
      recipient
      principal
      sgp
      gnfId
      fxPriceId
      lockedFxRate
      blockNumber
      blockTimestamp
      transactionHash
    }
    settlementExecuteds(
      first: $first
      orderBy: blockTimestamp
      orderDirection: desc
    ) {
      id
      internal_id
      recipient
      payout
      trancheADrawn
      blockNumber
      blockTimestamp
      transactionHash
    }
  }
`;
