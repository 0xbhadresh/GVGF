'use client';

import { useState } from 'react';
import { GuaranteeFormData } from '@/types';
import { formatPYUSD } from '@/lib/utils';
import { PYTH_PRICE_IDS } from '@/lib/contracts';
import { 
  UserIcon, 
  CurrencyDollarIcon, 
  ClockIcon, 
  GlobeAltIcon,
  InformationCircleIcon 
} from '@heroicons/react/24/outline';

interface BasicInfoStepProps {
  formData: GuaranteeFormData;
  onChange: (data: GuaranteeFormData) => void;
  onNext: () => void;
  pyusdBalance?: bigint;
}

export function BasicInfoStep({ formData, onChange, onNext, pyusdBalance }: BasicInfoStepProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});

  const fxPairs = Object.keys(PYTH_PRICE_IDS);
  const ttsOptions = [
    { value: 1, label: '1 Hour' },
    { value: 6, label: '6 Hours' },
    { value: 12, label: '12 Hours' },
    { value: 24, label: '24 Hours' },
    { value: 48, label: '48 Hours' },
    { value: 72, label: '72 Hours' },
    { value: 168, label: '1 Week' },
  ];

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.recipient) {
      newErrors.recipient = 'Recipient address is required';
    } else if (!/^0x[a-fA-F0-9]{40}$/.test(formData.recipient)) {
      newErrors.recipient = 'Invalid Ethereum address';
    }

    if (!formData.principal) {
      newErrors.principal = 'Principal amount is required';
    } else {
      const amount = parseFloat(formData.principal);
      if (isNaN(amount) || amount <= 0) {
        newErrors.principal = 'Principal must be a positive number';
      } else if (pyusdBalance && BigInt(Math.floor(amount * 1e6)) > pyusdBalance) {
        newErrors.principal = 'Insufficient PYUSD balance';
      }
    }

    if (!formData.ttsHours || formData.ttsHours <= 0) {
      newErrors.ttsHours = 'Time to settlement must be positive';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateForm()) {
      onNext();
    }
  };

  const handleInputChange = (field: keyof GuaranteeFormData, value: string | number) => {
    onChange({ ...formData, [field]: value });
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' });
    }
  };

  return (
    <div className="card max-w-2xl mx-auto">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Basic Information</h3>
        <p className="text-gray-600">
          Enter the details for your cross-border payment guarantee
        </p>
      </div>

      <div className="space-y-6">
        {/* Recipient Address */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <UserIcon className="w-4 h-4 inline mr-2" />
            Recipient Address
          </label>
          <input
            type="text"
            value={formData.recipient}
            onChange={(e) => handleInputChange('recipient', e.target.value)}
            placeholder="0x..."
            className={`input-field ${errors.recipient ? 'border-red-300 focus:ring-red-500' : ''}`}
          />
          {errors.recipient && (
            <p className="mt-1 text-sm text-red-600">{errors.recipient}</p>
          )}
          <p className="mt-1 text-sm text-gray-500">
            The Ethereum address that will receive the guaranteed payment
          </p>
        </div>

        {/* Principal Amount */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <CurrencyDollarIcon className="w-4 h-4 inline mr-2" />
            Principal Amount (PYUSD)
          </label>
          <div className="relative">
            <input
              type="number"
              step="0.01"
              min="0"
              value={formData.principal}
              onChange={(e) => handleInputChange('principal', e.target.value)}
              placeholder="1000.00"
              className={`input-field pr-16 ${errors.principal ? 'border-red-300 focus:ring-red-500' : ''}`}
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-3">
              <span className="text-gray-500 text-sm">PYUSD</span>
            </div>
          </div>
          {errors.principal && (
            <p className="mt-1 text-sm text-red-600">{errors.principal}</p>
          )}
          <div className="mt-1 flex justify-between text-sm text-gray-500">
            <span>The amount to be guaranteed and escrowed</span>
            {pyusdBalance && (
              <span>Balance: {formatPYUSD(pyusdBalance)} PYUSD</span>
            )}
          </div>
        </div>

        {/* Time to Settlement */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <ClockIcon className="w-4 h-4 inline mr-2" />
            Time to Settlement (TTS)
          </label>
          <select
            value={formData.ttsHours}
            onChange={(e) => handleInputChange('ttsHours', parseInt(e.target.value))}
            className="input-field"
          >
            {ttsOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <p className="mt-1 text-sm text-gray-500">
            How long until the settlement can be executed
          </p>
        </div>

        {/* FX Pair */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <GlobeAltIcon className="w-4 h-4 inline mr-2" />
            FX Pair for Protection
          </label>
          <select
            value={formData.fxPair}
            onChange={(e) => handleInputChange('fxPair', e.target.value)}
            className="input-field"
          >
            {fxPairs.map((pair) => (
              <option key={pair} value={pair}>
                {pair}
              </option>
            ))}
          </select>
          <p className="mt-1 text-sm text-gray-500">
            The currency pair for FX rate protection via Pyth Network
          </p>
        </div>

        {/* Optional Metadata */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            NFT Metadata (Optional)
          </label>
          <textarea
            value={formData.metadata}
            onChange={(e) => handleInputChange('metadata', e.target.value)}
            placeholder="Custom description for the guarantee NFT..."
            rows={3}
            className="input-field"
          />
          <p className="mt-1 text-sm text-gray-500">
            Custom metadata for the guarantee NFT. Leave blank for auto-generated metadata.
          </p>
        </div>

        {/* Info Box */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex">
            <InformationCircleIcon className="w-5 h-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
            <div className="text-sm text-blue-800">
              <p className="font-medium mb-1">How it works:</p>
              <ul className="space-y-1 text-blue-700">
                <li>• Your PYUSD will be locked in escrow for the TTS duration</li>
                <li>• A Settlement Guarantee Premium (SGP) will be calculated and charged</li>
                <li>• You'll receive an NFT representing your guarantee</li>
                <li>• FX protection is provided via Tranche A reserves</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end mt-8">
        <button
          onClick={handleNext}
          className="btn-primary"
        >
          Continue to Premium Preview
        </button>
      </div>
    </div>
  );
}
