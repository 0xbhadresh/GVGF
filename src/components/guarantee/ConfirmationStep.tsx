'use client';

import { GuaranteeFormData, PremiumCalculation } from '@/types';
import { formatPYUSD } from '@/lib/utils';
import { 
  CheckCircleIcon, 
  ExclamationTriangleIcon, 
  ShieldCheckIcon,
  CurrencyDollarIcon,
  ClockIcon,
  KeyIcon
} from '@heroicons/react/24/outline';

interface ConfirmationStepProps {
  formData: GuaranteeFormData;
  premium: PremiumCalculation | null;
  needsApproval: boolean;
  isApproving: boolean;
  isCreating: boolean;
  onSubmit: () => void;
  onBack: () => void;
  pyusdBalance?: bigint;
  allowance?: bigint;
}

export function ConfirmationStep({
  formData,
  premium,
  needsApproval,
  isApproving,
  isCreating,
  onSubmit,
  onBack,
  pyusdBalance,
  allowance
}: ConfirmationStepProps) {
  if (!premium) return null;

  const totalCost = BigInt(formData.principal.replace(/[^\d.]/g, '') || '0') * BigInt(1e6) + premium.sgp;
  const hasInsufficientBalance = pyusdBalance ? totalCost > pyusdBalance : false;

  return (
    <div className="card max-w-3xl mx-auto">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Confirmation</h3>
        <p className="text-gray-600">
          Review and confirm your guarantee details before submitting
        </p>
      </div>

      {/* Warning for insufficient balance */}
      {hasInsufficientBalance && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div className="flex">
            <ExclamationTriangleIcon className="w-5 h-5 text-red-600 mt-0.5 mr-3 flex-shrink-0" />
            <div>
              <h4 className="text-sm font-medium text-red-800">Insufficient Balance</h4>
              <p className="text-sm text-red-700 mt-1">
                You need {formatPYUSD(totalCost)} PYUSD but only have {formatPYUSD(pyusdBalance || 0n)} PYUSD.
                Please add more PYUSD to your wallet before proceeding.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column - Summary */}
        <div className="space-y-6">
          {/* Guarantee Summary */}
          <div className="bg-gray-50 rounded-lg p-6">
            <div className="flex items-center mb-4">
              <ShieldCheckIcon className="w-5 h-5 text-primary-600 mr-2" />
              <h4 className="font-medium text-gray-900">Guarantee Summary</h4>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Principal Amount:</span>
                <span className="text-sm font-medium">{formData.principal} PYUSD</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Settlement Premium:</span>
                <span className="text-sm font-medium">{formatPYUSD(premium.sgp)} PYUSD</span>
              </div>
              <div className="flex justify-between border-t border-gray-200 pt-3">
                <span className="text-sm font-semibold text-gray-900">Total Cost:</span>
                <span className="text-sm font-semibold text-gray-900">{formatPYUSD(totalCost)} PYUSD</span>
              </div>
            </div>
          </div>

          {/* Payment Details */}
          <div className="bg-blue-50 rounded-lg p-6">
            <div className="flex items-center mb-4">
              <CurrencyDollarIcon className="w-5 h-5 text-blue-600 mr-2" />
              <h4 className="font-medium text-gray-900">Payment Details</h4>
            </div>
            <div className="space-y-3">
              <div>
                <span className="text-sm text-gray-600">Recipient:</span>
                <p className="text-sm font-mono bg-white px-2 py-1 rounded mt-1 break-all">
                  {formData.recipient}
                </p>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">FX Pair:</span>
                <span className="text-sm font-medium">{formData.fxPair}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Time to Settlement:</span>
                <span className="text-sm font-medium">{formData.ttsHours} hours</span>
              </div>
            </div>
          </div>

          {/* Tranche Allocation */}
          <div className="bg-green-50 rounded-lg p-6">
            <div className="flex items-center mb-4">
              <ClockIcon className="w-5 h-5 text-green-600 mr-2" />
              <h4 className="font-medium text-gray-900">Risk Protection</h4>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">FX Protection (Tranche A):</span>
                <span className="text-sm font-medium">{formatPYUSD(premium.trancheA)} PYUSD</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">MIN Protection (Tranche B):</span>
                <span className="text-sm font-medium">{formatPYUSD(premium.trancheB)} PYUSD</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Locked FX Rate:</span>
                <span className="text-sm font-medium">{formatPYUSD(premium.fxRate, 8)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Actions */}
        <div className="space-y-6">
          {/* Transaction Steps */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h4 className="font-medium text-gray-900 mb-4">Transaction Steps</h4>
            <div className="space-y-4">
              {/* Step 1: Approval */}
              <div className="flex items-start">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center mr-3 mt-0.5 ${
                  needsApproval 
                    ? isApproving 
                      ? 'bg-yellow-100 border-2 border-yellow-500' 
                      : 'bg-gray-100 border-2 border-gray-300'
                    : 'bg-green-100 border-2 border-green-500'
                }`}>
                  {needsApproval ? (
                    isApproving ? (
                      <div className="w-3 h-3 border-2 border-yellow-500 border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <span className="text-xs font-bold text-gray-600">1</span>
                    )
                  ) : (
                    <CheckCircleIcon className="w-4 h-4 text-green-600" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">
                    {needsApproval ? 'Approve PYUSD Spending' : 'PYUSD Approved'}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {needsApproval 
                      ? `Allow the escrow contract to spend ${formatPYUSD(totalCost)} PYUSD`
                      : `Contract approved to spend ${formatPYUSD(allowance || 0n)} PYUSD`
                    }
                  </p>
                </div>
              </div>

              {/* Step 2: Create Guarantee */}
              <div className="flex items-start">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center mr-3 mt-0.5 ${
                  needsApproval 
                    ? 'bg-gray-100 border-2 border-gray-300'
                    : isCreating
                      ? 'bg-yellow-100 border-2 border-yellow-500'
                      : 'bg-gray-100 border-2 border-gray-300'
                }`}>
                  {!needsApproval && isCreating ? (
                    <div className="w-3 h-3 border-2 border-yellow-500 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <span className="text-xs font-bold text-gray-600">2</span>
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">Create Guarantee</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Lock funds in escrow and mint guarantee NFT
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Wallet Info */}
          <div className="bg-gray-50 rounded-lg p-6">
            <div className="flex items-center mb-4">
              <KeyIcon className="w-5 h-5 text-gray-600 mr-2" />
              <h4 className="font-medium text-gray-900">Wallet Status</h4>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">PYUSD Balance:</span>
                <span className="text-sm font-medium">{formatPYUSD(pyusdBalance || 0n)} PYUSD</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Current Allowance:</span>
                <span className="text-sm font-medium">{formatPYUSD(allowance || 0n)} PYUSD</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Required Amount:</span>
                <span className="text-sm font-medium">{formatPYUSD(totalCost)} PYUSD</span>
              </div>
            </div>
          </div>

          {/* Important Notes */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex">
              <ExclamationTriangleIcon className="w-5 h-5 text-yellow-600 mt-0.5 mr-3 flex-shrink-0" />
              <div className="text-sm text-yellow-800">
                <p className="font-medium mb-1">Important Notes:</p>
                <ul className="space-y-1 text-yellow-700">
                  <li>• Funds will be locked for {formData.ttsHours} hours</li>
                  <li>• Settlement can be executed after TTS expires</li>
                  <li>• You'll receive an NFT representing this guarantee</li>
                  <li>• Gas fees apply for both transactions</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-between mt-8">
        <button
          onClick={onBack}
          className="btn-secondary"
          disabled={isApproving || isCreating}
        >
          Back to Preview
        </button>
        <button
          onClick={onSubmit}
          disabled={hasInsufficientBalance || isApproving || isCreating}
          className="btn-primary flex items-center"
        >
          {isApproving ? (
            <>
              <div className="loading-spinner mr-2" />
              Approving PYUSD...
            </>
          ) : isCreating ? (
            <>
              <div className="loading-spinner mr-2" />
              Creating Guarantee...
            </>
          ) : needsApproval ? (
            'Approve PYUSD'
          ) : (
            'Create Guarantee'
          )}
        </button>
      </div>
    </div>
  );
}
