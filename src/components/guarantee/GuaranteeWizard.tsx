'use client';

import { useState, useEffect } from 'react';
import { useAccount, useContractRead, useContractWrite, usePrepareContractWrite, useWaitForTransaction } from 'wagmi';
import { parseUnits } from 'viem';
import { CONTRACTS, SETTLEMENT_ESCROW_ABI, ERC20_ABI, PYTH_PRICE_IDS } from '@/lib/contracts';
import { GuaranteeFormData, PremiumCalculation } from '@/types';
import { formatPYUSD, parsePYUSD, generateNFTMetadata } from '@/lib/utils';
import { StepIndicator } from './StepIndicator';
import { BasicInfoStep } from './BasicInfoStep';
import { PremiumPreview } from './PremiumPreview';
import { ConfirmationStep } from './ConfirmationStep';
import { toast } from 'react-hot-toast';

const STEPS = [
  { id: 1, name: 'Basic Information', description: 'Enter guarantee details' },
  { id: 2, name: 'Premium Preview', description: 'Review SGP calculation' },
  { id: 3, name: 'Confirmation', description: 'Approve and submit' },
];

export function GuaranteeWizard() {
  const { address } = useAccount();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<GuaranteeFormData>({
    recipient: '',
    principal: '',
    ttsHours: 24,
    fxPair: 'USD/EUR',
    metadata: '',
  });
  const [premium, setPremium] = useState<PremiumCalculation | null>(null);
  const [loading, setLoading] = useState(false);

  // Get PYUSD balance and allowance
  const { data: pyusdBalance } = useContractRead({
    address: CONTRACTS.PYUSD,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
  });

  const { data: allowance } = useContractRead({
    address: CONTRACTS.PYUSD,
    abi: ERC20_ABI,
    functionName: 'allowance',
    args: address ? [address, CONTRACTS.SETTLEMENT_ESCROW] : undefined,
  });

  // Calculate premium when form data changes
  useEffect(() => {
    const calculatePremium = async () => {
      if (!formData.principal || !formData.ttsHours) return;

      try {
        setLoading(true);
        const principalWei = parsePYUSD(formData.principal);
        const ttsSeconds = formData.ttsHours * 3600;
        const priceId = PYTH_PRICE_IDS[formData.fxPair as keyof typeof PYTH_PRICE_IDS];

        // This would normally be a contract call, but for demo we'll simulate
        const mockPremium: PremiumCalculation = {
          sgp: principalWei / 100n, // 1% of principal
          trancheA: (principalWei / 100n) * 60n / 100n, // 60% of SGP
          trancheB: (principalWei / 100n) * 40n / 100n, // 40% of SGP
          fxRate: parseUnits('0.85', 8), // Mock EUR/USD rate
        };

        setPremium(mockPremium);
      } catch (error) {
        console.error('Error calculating premium:', error);
        toast.error('Failed to calculate premium');
      } finally {
        setLoading(false);
      }
    };

    if (currentStep >= 2) {
      calculatePremium();
    }
  }, [formData, currentStep]);

  // Prepare approval transaction
  const totalRequired = premium ? parsePYUSD(formData.principal) + premium.sgp : 0n;
  const needsApproval = allowance ? allowance < totalRequired : true;

  const { config: approveConfig } = usePrepareContractWrite({
    address: CONTRACTS.PYUSD,
    abi: ERC20_ABI,
    functionName: 'approve',
    args: [CONTRACTS.SETTLEMENT_ESCROW, totalRequired],
    enabled: needsApproval && totalRequired > 0n,
  });

  const { write: approve, data: approveData } = useContractWrite(approveConfig);
  const { isLoading: isApproving } = useWaitForTransaction({
    hash: approveData?.hash,
  });

  // Prepare guarantee transaction
  const { config: guaranteeConfig } = usePrepareContractWrite({
    address: CONTRACTS.SETTLEMENT_ESCROW,
    abi: SETTLEMENT_ESCROW_ABI,
    functionName: 'initiateGuarantee',
    args: [
      formData.recipient as `0x${string}`,
      parsePYUSD(formData.principal),
      BigInt(formData.ttsHours * 3600),
      PYTH_PRICE_IDS[formData.fxPair as keyof typeof PYTH_PRICE_IDS],
      formData.metadata || generateNFTMetadata(0, formData.principal, formData.recipient, formData.ttsHours * 3600),
    ],
    enabled: !needsApproval && currentStep === 3,
  });

  const { write: createGuarantee, data: guaranteeData } = useContractWrite(guaranteeConfig);
  const { isLoading: isCreating, isSuccess } = useWaitForTransaction({
    hash: guaranteeData?.hash,
  });

  const handleNext = () => {
    if (currentStep < STEPS.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    if (needsApproval) {
      approve?.();
      toast.loading('Approving PYUSD...', { id: 'approve' });
    } else {
      createGuarantee?.();
      toast.loading('Creating guarantee...', { id: 'create' });
    }
  };

  // Handle transaction success
  useEffect(() => {
    if (isSuccess) {
      toast.success('Guarantee created successfully!', { id: 'create' });
      // Reset form or redirect
      setCurrentStep(1);
      setFormData({
        recipient: '',
        principal: '',
        ttsHours: 24,
        fxPair: 'USD/EUR',
        metadata: '',
      });
      setPremium(null);
    }
  }, [isSuccess]);

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <BasicInfoStep
            formData={formData}
            onChange={setFormData}
            onNext={handleNext}
            pyusdBalance={pyusdBalance}
          />
        );
      case 2:
        return (
          <PremiumPreview
            formData={formData}
            premium={premium}
            loading={loading}
            onNext={handleNext}
            onBack={handleBack}
          />
        );
      case 3:
        return (
          <ConfirmationStep
            formData={formData}
            premium={premium}
            needsApproval={needsApproval}
            isApproving={isApproving}
            isCreating={isCreating}
            onSubmit={handleSubmit}
            onBack={handleBack}
            pyusdBalance={pyusdBalance}
            allowance={allowance}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Create New Guarantee</h2>
        <p className="text-gray-600">
          Secure your cross-border payment with PYUSD escrow and FX protection
        </p>
      </div>

      <StepIndicator steps={STEPS} currentStep={currentStep} />

      <div className="mt-8">
        {renderStep()}
      </div>
    </div>
  );
}
