'use client';

import { Guarantee } from '@/types';
import { formatPYUSD } from '@/lib/utils';
import { 
  ShieldCheckIcon, 
  ClockIcon, 
  CheckCircleIcon, 
  CurrencyDollarIcon,
  ArrowTrendingUpIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

interface MetricsCardsProps {
  guarantees: Guarantee[];
  loading: boolean;
}

export function MetricsCards({ guarantees, loading }: MetricsCardsProps) {
  const activeGuarantees = guarantees.filter(g => g.status === 2);
  const settledGuarantees = guarantees.filter(g => g.status === 3);
  const totalPYUSDLocked = activeGuarantees.reduce((sum, g) => sum + BigInt(g.principal) + BigInt(g.sgp), 0n);
  const totalSGPPaid = guarantees.reduce((sum, g) => sum + BigInt(g.sgp), 0n);
  const totalFXExposure = activeGuarantees.reduce((sum, g) => sum + BigInt(g.trancheA), 0n);

  const metrics = [
    {
      title: 'Active Guarantees',
      value: activeGuarantees.length.toString(),
      icon: ShieldCheckIcon,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      change: '+2 this week',
      changeType: 'positive' as const,
    },
    {
      title: 'Total PYUSD Locked',
      value: `${formatPYUSD(totalPYUSDLocked)}`,
      icon: CurrencyDollarIcon,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      change: '+12.5% from last month',
      changeType: 'positive' as const,
    },
    {
      title: 'Settled Guarantees',
      value: settledGuarantees.length.toString(),
      icon: CheckCircleIcon,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
      change: `${settledGuarantees.length} completed`,
      changeType: 'neutral' as const,
    },
    {
      title: 'Total SGP Paid',
      value: `${formatPYUSD(totalSGPPaid)}`,
      icon: ArrowTrendingUpIcon,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
      change: 'Premium fees earned',
      changeType: 'neutral' as const,
    },
    {
      title: 'FX Exposure',
      value: `${formatPYUSD(totalFXExposure)}`,
      icon: ExclamationTriangleIcon,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
      change: 'Tranche A reserves',
      changeType: 'neutral' as const,
    },
    {
      title: 'Avg Settlement Time',
      value: '2.4h',
      icon: ClockIcon,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-100',
      change: '-15min from avg',
      changeType: 'positive' as const,
    },
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="metric-card animate-pulse">
            <div className="flex items-center justify-between">
              <div>
                <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-20"></div>
              </div>
              <div className="w-12 h-12 bg-gray-200 rounded-lg"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {metrics.map((metric, index) => (
        <div key={index} className="metric-card fade-in">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600 mb-1">
                {metric.title}
              </p>
              <p className="text-2xl font-bold text-gray-900 mb-1">
                {metric.value}
              </p>
              <p className={`text-xs ${
                metric.changeType === 'positive' 
                  ? 'text-green-600' 
                  : 'text-gray-500'
              }`}>
                {metric.change}
              </p>
            </div>
            <div className={`w-12 h-12 ${metric.bgColor} rounded-lg flex items-center justify-center`}>
              <metric.icon className={`w-6 h-6 ${metric.color}`} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
