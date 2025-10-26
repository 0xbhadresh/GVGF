'use client';

import { useState, useEffect } from 'react';
import { useAccount, useContractWrite, useContractRead, usePrepareContractWrite } from 'wagmi';
import { parseUnits, formatUnits } from 'viem';
import { toast } from 'react-hot-toast';
import { CONTRACTS, SETTLEMENT_ESCROW_ABI, ROSE_ENGINE_ABI, ERC20_ABI, PYTH_PRICE_IDS } from '@/lib/contracts';
import { generateNFTMetadata } from '@/lib/utils';
import { useUserGuarantees } from '@/hooks/useGraphQLGuarantees';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { PYUSDLogo, PYUSDAmount } from '@/components/ui/PYUSDLogo';
import { 
  CurrencyDollarIcon, 
  ClockIcon, 
  UserIcon, 
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';

interface GuaranteeFormData {
  recipient: string;
  principal: string;
  ttsHours: string;
  fxPair: string;
}

interface PremiumCalculation {
  sgp: bigint;
  trancheA: bigint;
  trancheB: bigint;
  fxRate: bigint;
}

export function GraphQLGuaranteeWizard() {
  const { address } = useAccount();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<GuaranteeFormData>({
    recipient: '',
    principal: '',
    ttsHours: '24',
    fxPair: 'USD/EUR'
  });
  const [premiumCalculation, setPremiumCalculation] = useState<PremiumCalculation | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [calculationError, setCalculationError] = useState<string | null>(null);

  // GraphQL hook for real-time updates
  const { refetch: refetchGuarantees } = useUserGuarantees();

  // Get user's PYUSD balance
  const { data: pyusdBalance } = useContractRead({
    address: CONTRACTS.PYUSD,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: [address as `0x${string}`],
    enabled: !!address,
  });

  // Get user's PYUSD allowance
  const { data: pyusdAllowance } = useContractRead({
    address: CONTRACTS.PYUSD,
    abi: ERC20_ABI,
    functionName: 'allowance',
    args: [address as `0x${string}`, CONTRACTS.SETTLEMENT_ESCROW],
    enabled: !!address,
  });

  // Calculate premium when form data changes
  const { data: calculatedPremium } = useContractRead({
    address: CONTRACTS.ROSE_ENGINE,
    abi: ROSE_ENGINE_ABI,
    functionName: 'calculatePremium',
    args: [
      formData.principal ? parseUnits(formData.principal, 6) : 0n,
      formData.ttsHours ? BigInt(parseInt(formData.ttsHours) * 3600) : 0n,
      PYTH_PRICE_IDS[formData.fxPair as keyof typeof PYTH_PRICE_IDS] as `0x${string}`
    ],
    enabled: !!(formData.principal && formData.ttsHours && formData.fxPair),
    onSuccess: (data) => {
      setPremiumCalculation({
        sgp: data[0],
        trancheA: data[1],
        trancheB: data[2],
        fxRate: data[3]
      });
      setCalculationError(null);
    },
    onError: (error) => {
      setCalculationError(error.message);
      setPremiumCalculation(null);
    }
  });

  // Prepare PYUSD approval
  const { config: approveConfig } = usePrepareContractWrite({
    address: CONTRACTS.PYUSD,
    abi: ERC20_ABI,
    functionName: 'approve',
    args: [
      CONTRACTS.SETTLEMENT_ESCROW,
      premiumCalculation ? 
        parseUnits(formData.principal, 6) + premiumCalculation.sgp + premiumCalculation.trancheA + premiumCalculation.trancheB :
        0n
    ],
    enabled: !!premiumCalculation && currentStep === 3,
  });

  // Prepare guarantee initiation
  const { config: initiateConfig } = usePrepareContractWrite({
    address: CONTRACTS.SETTLEMENT_ESCROW,
    abi: SETTLEMENT_ESCROW_ABI,
    functionName: 'initiateGuarantee',
    args: [
      formData.recipient as `0x${string}`,
      parseUnits(formData.principal, 6),
      BigInt(parseInt(formData.ttsHours) * 3600),
      PYTH_PRICE_IDS[formData.fxPair as keyof typeof PYTH_PRICE_IDS] as `0x${string}`,
      generateNFTMetadata(
        0, // Will be set by contract
        formData.principal,
        formData.recipient,
        parseInt(formData.ttsHours) * 3600
      )
    ],
    enabled: currentStep === 4 && !!premiumCalculation,
  });

  // Contract write hooks
  const { write: approveWrite, isLoading: isApproving } = useContractWrite({
    ...approveConfig,
    onSuccess: () => {
      toast.success('PYUSD approval successful!');
      setCurrentStep(4);
    },
    onError: (error) => {
      toast.error(`Approval failed: ${error.message}`);
    }
  });

  const { write: initiateWrite, isLoading: isInitiating } = useContractWrite({
    ...initiateConfig,
    onSuccess: () => {
      toast.success('Guarantee initiated successfully!');
      // Refetch GraphQL data
      refetchGuarantees();
      // Reset form
      setFormData({
        recipient: '',
        principal: '',
        ttsHours: '24',
        fxPair: 'USD/EUR'
      });
      setCurrentStep(1);
      setPremiumCalculation(null);
    },
    onError: (error) => {
      toast.error(`Guarantee initiation failed: ${error.message}`);
    }
  });

  const totalCost = premiumCalculation ? 
    parseUnits(formData.principal, 6) + premiumCalculation.sgp + premiumCalculation.trancheA + premiumCalculation.trancheB :
    0n;

  const hasEnoughBalance = pyusdBalance ? pyusdBalance >= totalCost : false;
  const hasEnoughAllowance = pyusdAllowance ? pyusdAllowance >= totalCost : false;

  const handleInputChange = (field: keyof GuaranteeFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        return !!(formData.recipient && formData.recipient.match(/^0x[a-fA-F0-9]{40}$/));
      case 2:
        return !!(formData.principal && parseFloat(formData.principal) > 0 && formData.ttsHours && parseInt(formData.ttsHours) > 0);
      case 3:
        return !!premiumCalculation && hasEnoughBalance;
      case 4:
        return hasEnoughAllowance;
      default:
        return false;
    }
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(1, prev - 1));
  };

  const steps = [
    { number: 1, title: 'Recipient', icon: UserIcon },
    { number: 2, title: 'Amount & Time', icon: CurrencyDollarIcon },
    { number: 3, title: 'Review & Approve', icon: CheckCircleIcon },
    { number: 4, title: 'Confirm', icon: ArrowRightIcon }
  ];

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">Create New Guarantee</h2>
          <p className="text-gray-600 mt-1">
            Set up a cross-border payment guarantee with real-time GraphQL monitoring
          </p>
        </div>

        {/* Progress Steps */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.number} className="flex items-center">
                <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                  currentStep >= step.number 
                    ? 'bg-blue-600 border-blue-600 text-white' 
                    : 'border-gray-300 text-gray-400'
                }`}>
                  {currentStep > step.number ? (
                    <CheckCircleIcon className="w-5 h-5" />
                  ) : (
                    <step.icon className="w-5 h-5" />
                  )}
                </div>
                <div className="ml-3">
                  <p className={`text-sm font-medium ${
                    currentStep >= step.number ? 'text-blue-600' : 'text-gray-400'
                  }`}>
                    Step {step.number}
                  </p>
                  <p className={`text-xs ${
                    currentStep >= step.number ? 'text-gray-900' : 'text-gray-400'
                  }`}>
                    {step.title}
                  </p>
                </div>
                {index < steps.length - 1 && (
                  <div className={`w-16 h-0.5 ml-6 ${
                    currentStep > step.number ? 'bg-blue-600' : 'bg-gray-300'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <div className="p-6">
          {/* Step 1: Recipient */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Recipient Address
                </label>
                <input
                  type="text"
                  value={formData.recipient}
                  onChange={(e) => handleInputChange('recipient', e.target.value)}
                  placeholder="0x..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Enter the Ethereum address that will receive the guaranteed payment
                </p>
              </div>
            </div>
          )}

          {/* Step 2: Amount & Time */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                    Principal Amount
                    <PYUSDLogo size="sm" className="ml-2" showText />
                  </label>
                  <input
                    type="number"
                    value={formData.principal}
                    onChange={(e) => handleInputChange('principal', e.target.value)}
                    placeholder="1000"
                    min="0"
                    step="0.01"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Time to Settlement (Hours)
                  </label>
                  <select
                    value={formData.ttsHours}
                    onChange={(e) => handleInputChange('ttsHours', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="1">1 Hour</option>
                    <option value="6">6 Hours</option>
                    <option value="12">12 Hours</option>
                    <option value="24">24 Hours</option>
                    <option value="48">48 Hours</option>
                    <option value="72">72 Hours</option>
                    <option value="168">1 Week</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  FX Pair
                </label>
                <select
                  value={formData.fxPair}
                  onChange={(e) => handleInputChange('fxPair', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  {Object.keys(PYTH_PRICE_IDS).map(pair => (
                    <option key={pair} value={pair}>{pair}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Step 3: Review & Approve */}
          {currentStep === 3 && (
            <div className="space-y-6">
              {calculationError && (
                <ErrorBanner
                  title="Premium Calculation Error"
                  message={calculationError}
                  variant="error"
                />
              )}
              
              {premiumCalculation && (
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Cost Breakdown</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Principal Amount:</span>
                      <PYUSDAmount amount={formData.principal} size="sm" />
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Settlement Guarantee Premium:</span>
                      <PYUSDAmount amount={formatUnits(premiumCalculation.sgp, 6)} size="sm" />
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Tranche A (FX Buffer):</span>
                      <PYUSDAmount amount={formatUnits(premiumCalculation.trancheA, 6)} size="sm" />
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Tranche B (MIN Fund):</span>
                      <PYUSDAmount amount={formatUnits(premiumCalculation.trancheB, 6)} size="sm" />
                    </div>
                    <div className="border-t border-gray-200 pt-3">
                      <div className="flex justify-between text-lg font-semibold">
                        <span>Total Cost:</span>
                        <PYUSDAmount amount={formatUnits(totalCost, 6)} size="md" />
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                    <div className="flex justify-between text-sm">
                      <span>Your Balance:</span>
                      <PYUSDAmount 
                        amount={pyusdBalance ? formatUnits(pyusdBalance, 6) : '0'} 
                        size="sm" 
                        className={hasEnoughBalance ? 'text-green-600' : 'text-red-600'}
                      />
                    </div>
                  </div>
                </div>
              )}

              {!hasEnoughBalance && (
                <ErrorBanner
                  title="Insufficient Balance"
                  message="You don't have enough PYUSD to create this guarantee."
                  variant="error"
                />
              )}
            </div>
          )}

          {/* Step 4: Confirm */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <div className="bg-green-50 rounded-lg p-6">
                <div className="flex items-center">
                  <CheckCircleIcon className="w-6 h-6 text-green-600 mr-3" />
                  <div>
                    <h3 className="text-lg font-semibold text-green-900">Ready to Create Guarantee</h3>
                    <p className="text-green-700">All requirements met. Click confirm to initiate the guarantee.</p>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Final Summary</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Recipient:</span>
                    <span className="font-mono">{formData.recipient}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Amount:</span>
                    <PYUSDAmount amount={formData.principal} size="sm" />
                  </div>
                  <div className="flex justify-between">
                    <span>Settlement Time:</span>
                    <span>{formData.ttsHours} hours</span>
                  </div>
                  <div className="flex justify-between">
                    <span>FX Pair:</span>
                    <span>{formData.fxPair}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="p-6 border-t border-gray-200 flex justify-between">
          <button
            onClick={prevStep}
            disabled={currentStep === 1}
            className="px-6 py-2 text-sm font-medium text-gray-600 bg-gray-100 border border-gray-300 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>

          <div className="flex space-x-3">
            {currentStep < 3 && (
              <button
                onClick={nextStep}
                disabled={!validateStep(currentStep)}
                className="px-6 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            )}

            {currentStep === 3 && hasEnoughBalance && (
              <button
                onClick={() => approveWrite?.()}
                disabled={!approveWrite || isApproving}
                className="inline-flex items-center px-6 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isApproving && <LoadingSpinner size="sm" className="mr-2" />}
                {isApproving ? 'Approving...' : 'Approve PYUSD'}
              </button>
            )}

            {currentStep === 4 && (
              <button
                onClick={() => initiateWrite?.()}
                disabled={!initiateWrite || isInitiating}
                className="inline-flex items-center px-6 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isInitiating && <LoadingSpinner size="sm" className="mr-2" />}
                {isInitiating ? 'Creating...' : 'Create Guarantee'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
