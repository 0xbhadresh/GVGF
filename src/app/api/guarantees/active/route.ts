import { NextRequest, NextResponse } from 'next/server';
import { createPublicClient, http } from 'viem';
import { sepolia } from 'viem/chains';
import { CONTRACTS, SETTLEMENT_ESCROW_ABI } from '@/lib/contracts';
import { Guarantee } from '@/types';

const publicClient = createPublicClient({
  chain: sepolia,
  transport: http('https://eth-sepolia.g.alchemy.com/v2/E4-Xo4ab6uLc93t9NEezCFe2qW04MbBS', {
    timeout: 10_000, // 10 second timeout
    retryCount: 3,
    retryDelay: 1000,
  }),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userAddress = searchParams.get('address');

    // Get the next guarantee ID to know the range with timeout handling
    let nextGuaranteeId;
    try {
      nextGuaranteeId = await publicClient.readContract({
        address: CONTRACTS.SETTLEMENT_ESCROW,
        abi: SETTLEMENT_ESCROW_ABI,
        functionName: 'nextGuaranteeId',
      });
    } catch (error) {
      console.error('Failed to get next guarantee ID:', error);
      // Return empty array if we can't get the count
      return NextResponse.json([]);
    }

    if (!nextGuaranteeId || nextGuaranteeId === 0n) {
      return NextResponse.json([]);
    }

    const guarantees: Guarantee[] = [];
    const batchSize = 5; // Reduced batch size to avoid timeouts
    const maxGuarantees = Math.min(Number(nextGuaranteeId), 50); // Limit to 50 guarantees max

    // Fetch guarantees in batches
    for (let start = 1; start < maxGuarantees; start += batchSize) {
      const end = Math.min(start + batchSize, maxGuarantees);
      const batch = [];

      for (let i = start; i < end; i++) {
        batch.push(
          publicClient.readContract({
            address: CONTRACTS.SETTLEMENT_ESCROW,
            abi: SETTLEMENT_ESCROW_ABI,
            functionName: 'getGuarantee',
            args: [BigInt(i)],
          }).then(data => ({ id: i, data })).catch(() => null)
        );
      }

      const results = await Promise.allSettled(batch);
      
      for (const result of results) {
        if (result.status === 'fulfilled' && result.value) {
          const { id, data } = result.value;
          const [
            payer,
            recipient,
            principal,
            sgp,
            trancheA,
            trancheB,
            startTime,
            tts,
            fxPriceId,
            lockedFxRate,
            gnfId,
            status
          ] = data;

          const guarantee: Guarantee = {
            id,
            payer,
            recipient,
            principal: principal.toString(),
            sgp: sgp.toString(),
            trancheA: trancheA.toString(),
            trancheB: trancheB.toString(),
            startTime: Number(startTime),
            tts: Number(tts),
            fxPriceId,
            lockedFxRate: lockedFxRate.toString(),
            gnfId: Number(gnfId),
            status: Number(status),
          };

          // Filter for active guarantees (status = 2) and optionally by user
          if (guarantee.status === 2) {
            if (!userAddress || 
                guarantee.payer.toLowerCase() === userAddress.toLowerCase() ||
                guarantee.recipient.toLowerCase() === userAddress.toLowerCase()) {
              guarantees.push(guarantee);
            }
          }
        }
      }
    }

    return NextResponse.json(guarantees);
  } catch (error) {
    console.error('Error fetching active guarantees:', error);
    return NextResponse.json(
      { error: 'Failed to fetch active guarantees' },
      { status: 500 }
    );
  }
}
