'use client';

import { GuaranteeFormData, PremiumCalculation } from '@/types';
import { formatPYUSD, formatFXRate } from '@/lib/utils';
import { 
  CurrencyDollarIcon, 
  ShieldCheckIcon, 
  ArrowTrendingUpIcon,
  ClockIcon,
  InformationCircleIcon 
} from '@heroicons/react/24/outline';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface PremiumPreviewProps {
  formData: GuaranteeFormData;
  premium: PremiumCalculation | null;
  loading: boolean;
  onNext: () => void;
  onBack: () => void;
}

export function PremiumPreview({ formData, premium, loading, onNext, onBack }: PremiumPreviewProps) {
  if (loading || !premium) {
    return (
      <div className="card max-w-4xl mx-auto">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-48 mb-4"></div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-20 bg-gray-200 rounded"></div>
              ))}
            </div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  const totalCost = BigInt(formData.principal.replace(/[^\d.]/g, '') || '0') * BigInt(1e6) + premium.sgp;
  
  const trancheData = [
    { name: 'Tranche A (FX Protection)', value: Number(formatPYUSD(premium.trancheA)), color: '#3b82f6' },
    { name: 'Tranche B (MIN Protection)', value: Number(formatPYUSD(premium.trancheB)), color: '#10b981' },
  ];

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="text-sm font-medium">{payload[0].payload.name}</p>
          <p className="text-sm text-primary-600">
            {payload[0].value.toFixed(2)} PYUSD
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="card max-w-4xl mx-auto">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Premium Preview</h3>
        <p className="text-gray-600">
          Review the Settlement Guarantee Premium (SGP) and tranche allocation
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column - Details */}
        <div className="space-y-6">
          {/* Principal Summary */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center mb-3">
              <CurrencyDollarIcon className="w-5 h-5 text-gray-600 mr-2" />
              <h4 className="font-medium text-gray-900">Payment Details</h4>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Principal Amount:</span>
                <span className="font-medium">{formData.principal} PYUSD</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Recipient:</span>
                <span className="font-mono text-xs">{formData.recipient.slice(0, 10)}...{formData.recipient.slice(-8)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Time to Settlement:</span>
                <span className="font-medium">{formData.ttsHours}h</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">FX Pair:</span>
                <span className="font-medium">{formData.fxPair}</span>
              </div>
            </div>
          </div>

          {/* SGP Breakdown */}
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center mb-3">
              <ShieldCheckIcon className="w-5 h-5 text-blue-600 mr-2" />
              <h4 className="font-medium text-gray-900">Settlement Guarantee Premium</h4>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Base Premium:</span>
                <span className="font-medium">{formatPYUSD(premium.sgp)} PYUSD</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Premium Rate:</span>
                <span className="font-medium">~{((Number(formatPYUSD(premium.sgp)) / Number(formData.principal)) * 100).toFixed(2)}%</span>
              </div>
              <div className="flex justify-between border-t border-blue-200 pt-2 font-semibold">
                <span>Total Cost:</span>
                <span>{formatPYUSD(totalCost)} PYUSD</span>
              </div>
            </div>
          </div>

          {/* FX Rate Info */}
          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center mb-3">
              <ArrowTrendingUpIcon className="w-5 h-5 text-green-600 mr-2" />
              <h4 className="font-medium text-gray-900">FX Protection</h4>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Current Rate:</span>
                <span className="font-medium">{formatFXRate(premium.fxRate)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Locked Rate:</span>
                <span className="font-medium">{formatFXRate(premium.fxRate)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Protection Buffer:</span>
                <span className="font-medium">{formatPYUSD(premium.trancheA)} PYUSD</span>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-orange-50 rounded-lg p-4">
            <div className="flex items-center mb-3">
              <ClockIcon className="w-5 h-5 text-orange-600 mr-2" />
              <h4 className="font-medium text-gray-900">Settlement Timeline</h4>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Guarantee Active:</span>
                <span className="font-medium">Immediately</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Settlement Available:</span>
                <span className="font-medium">After {formData.ttsHours}h</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">NFT Minted:</span>
                <span className="font-medium">On confirmation</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Visualization */}
        <div className="space-y-6">
          {/* Tranche Allocation Chart */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h4 className="font-medium text-gray-900 mb-4 text-center">SGP Tranche Allocation</h4>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={trancheData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {trancheData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 space-y-2">
              {trancheData.map((item, index) => (
                <div key={index} className="flex items-center text-sm">
                  <div 
                    className="w-3 h-3 rounded-full mr-2"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-gray-600 flex-1">{item.name}</span>
                  <span className="font-medium">{item.value.toFixed(2)} PYUSD</span>
                </div>
              ))}
            </div>
          </div>

          {/* Risk Assessment */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h4 className="font-medium text-gray-900 mb-4">Risk Assessment</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">FX Risk</span>
                <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Low</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Settlement Risk</span>
                <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Protected</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Counterparty Risk</span>
                <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">Medium</span>
              </div>
            </div>
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex">
              <InformationCircleIcon className="w-5 h-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
              <div className="text-sm text-blue-800">
                <p className="font-medium mb-1">Premium Calculation:</p>
                <ul className="space-y-1 text-blue-700">
                  <li>• Base fee: 0.10% of principal</li>
                  <li>• Time factor: Based on TTS duration</li>
                  <li>• Tranche A: 60% for FX protection</li>
                  <li>• Tranche B: 40% for MIN claims</li>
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
        >
          Back to Basic Info
        </button>
        <button
          onClick={onNext}
          className="btn-primary"
        >
          Continue to Confirmation
        </button>
      </div>
    </div>
  );
}
