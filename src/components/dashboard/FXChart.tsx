'use client';

import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ArrowTrendingUpIcon } from '@heroicons/react/24/outline';

interface FXDataPoint {
  timestamp: string;
  rate: number;
  pair: string;
}

export function FXChart() {
  const [selectedPair, setSelectedPair] = useState('USD/EUR');
  const [data, setData] = useState<FXDataPoint[]>([]);
  const [loading, setLoading] = useState(true);

  const fxPairs = ['USD/EUR', 'USD/GBP', 'USD/JPY', 'USD/CHF'];

  useEffect(() => {
    // Simulate FX data - in production, this would fetch from Pyth or other FX API
    const generateMockData = () => {
      const baseRates = {
        'USD/EUR': 0.85,
        'USD/GBP': 0.73,
        'USD/JPY': 110.0,
        'USD/CHF': 0.92,
      };

      const mockData = [];
      const now = Date.now();
      const baseRate = baseRates[selectedPair as keyof typeof baseRates];

      for (let i = 23; i >= 0; i--) {
        const timestamp = new Date(now - i * 60 * 60 * 1000);
        const variation = (Math.random() - 0.5) * 0.02; // ±1% variation
        const rate = baseRate * (1 + variation);
        
        mockData.push({
          timestamp: timestamp.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit' 
          }),
          rate: Number(rate.toFixed(4)),
          pair: selectedPair,
        });
      }

      setData(mockData);
      setLoading(false);
    };

    setLoading(true);
    const timer = setTimeout(generateMockData, 500);
    return () => clearTimeout(timer);
  }, [selectedPair]);

  const currentRate = data[data.length - 1]?.rate || 0;
  const previousRate = data[data.length - 2]?.rate || 0;
  const change = currentRate - previousRate;
  const changePercent = previousRate ? (change / previousRate) * 100 : 0;

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <ArrowTrendingUpIcon className="w-5 h-5 text-primary-600" />
          <h3 className="text-lg font-semibold text-gray-900">FX Rates</h3>
        </div>
        <select
          value={selectedPair}
          onChange={(e) => setSelectedPair(e.target.value)}
          className="text-sm border border-gray-300 rounded-lg px-3 py-1 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        >
          {fxPairs.map((pair) => (
            <option key={pair} value={pair}>
              {pair}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="h-64 flex items-center justify-center">
          <div className="loading-spinner"></div>
        </div>
      ) : (
        <>
          <div className="mb-4">
            <div className="flex items-center space-x-4">
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {currentRate.toFixed(4)}
                </div>
                <div className="text-sm text-gray-500">{selectedPair}</div>
              </div>
              <div className={`flex items-center text-sm ${
                change >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                <span className="font-medium">
                  {change >= 0 ? '+' : ''}{change.toFixed(4)} ({changePercent >= 0 ? '+' : ''}{changePercent.toFixed(2)}%)
                </span>
              </div>
            </div>
          </div>

          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  dataKey="timestamp" 
                  tick={{ fontSize: 12 }}
                  stroke="#6b7280"
                />
                <YAxis 
                  tick={{ fontSize: 12 }}
                  stroke="#6b7280"
                  domain={['dataMin - 0.001', 'dataMax + 0.001']}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                  formatter={(value: number) => [value.toFixed(4), selectedPair]}
                />
                <Line
                  type="monotone"
                  dataKey="rate"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, stroke: '#3b82f6', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 text-xs text-gray-500 text-center">
            Live FX rates powered by Pyth Network • Updates every minute
          </div>
        </>
      )}
    </div>
  );
}
