import { NextRequest, NextResponse } from 'next/server';
import { createPublicClient, http } from 'viem';
import { sepolia } from 'viem/chains';
import { CONTRACTS, SETTLEMENT_ESCROW_ABI } from '@/lib/contracts';

const publicClient = createPublicClient({
  chain: sepolia,
  transport: http('https://eth-sepolia.g.alchemy.com/v2/E4-Xo4ab6uLc93t9NEezCFe2qW04MbBS', {
    timeout: 10_000, // 10 second timeout
    retryCount: 3,
    retryDelay: 1000,
  }),
});

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const guaranteeId = parseInt(params.id);
    
    if (isNaN(guaranteeId) || guaranteeId <= 0) {
      return NextResponse.json(
        { error: 'Invalid guarantee ID' },
        { status: 400 }
      );
    }

    // Fetch guarantee data from contract with timeout handling
    let guaranteeData;
    try {
      guaranteeData = await publicClient.readContract({
        address: CONTRACTS.SETTLEMENT_ESCROW,
        abi: SETTLEMENT_ESCROW_ABI,
        functionName: 'getGuarantee',
        args: [BigInt(guaranteeId)],
      });
    } catch (contractError) {
      console.error('Contract call failed:', contractError);
      
      // Return a more specific error for contract failures
      if (contractError instanceof Error && contractError.message.includes('timeout')) {
        return NextResponse.json(
          { error: 'Network timeout - please try again' },
          { status: 504 }
        );
      }
      
      return NextResponse.json(
        { error: 'Guarantee not found or contract unavailable' },
        { status: 404 }
      );
    }

    // Transform the contract response to our Guarantee type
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
    ] = guaranteeData;

    const guarantee = {
      id: guaranteeId,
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

    return NextResponse.json(guarantee);
  } catch (error) {
    console.error('Error fetching guarantee:', error);
    return NextResponse.json(
      { error: 'Failed to fetch guarantee' },
      { status: 500 }
    );
  }
}
