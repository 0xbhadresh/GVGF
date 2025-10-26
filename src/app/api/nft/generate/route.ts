import { NextRequest, NextResponse } from 'next/server';
import { generateAndUploadNFT } from '@/lib/nftGenerator';
import { Guarantee } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const guarantee: Guarantee = await request.json();
    
    if (!guarantee || !guarantee.id) {
      return NextResponse.json(
        { error: 'Invalid guarantee data' },
        { status: 400 }
      );
    }

    const result = await generateAndUploadNFT(guarantee);
    
    if (!result.cid || !result.imageUrl) {
      return NextResponse.json(
        { error: 'Failed to generate NFT' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      cid: result.cid,
      imageUrl: result.imageUrl,
      metadata: result.metadata,
    });
  } catch (error) {
    console.error('Error generating NFT:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
