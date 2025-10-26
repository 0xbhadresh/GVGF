'use client';

import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { GraphQLDashboardOverview } from '@/components/dashboard/GraphQLDashboardOverview';
import { GraphQLGuaranteeWizard } from '@/components/guarantee/GraphQLGuaranteeWizard';
import { GraphQLTransactionHistory } from '@/components/history/GraphQLTransactionHistory';
import { GraphQLAnalytics } from '@/components/analytics/GraphQLAnalytics';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { 
  HomeIcon, 
  PlusCircleIcon, 
  ClockIcon, 
  ChartBarIcon 
} from '@heroicons/react/24/outline';

type ActiveTab = 'dashboard' | 'create' | 'history' | 'analytics';

export default function HomePage() {
  const { isConnected } = useAccount();
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const navigation = [
    { name: 'Dashboard', id: 'dashboard', icon: HomeIcon },
    { name: 'Create Guarantee', id: 'create', icon: PlusCircleIcon },
    { name: 'Transaction History', id: 'history', icon: ClockIcon },
    { name: 'Analytics', id: 'analytics', icon: ChartBarIcon },
  ];

  if (!mounted) {
    // Return a loading state that matches the structure to prevent hydration mismatch
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              GVGF Dashboard
            </h1>
            <p className="text-gray-600">
              Loading...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              GVGF Dashboard
            </h1>
            <p className="text-gray-600">
              Global Value Guarantee Fabric - Connect your wallet to access the dashboard
            </p>
          </div>
          <div className="mb-6">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <ChartBarIcon className="w-8 h-8 text-primary-600" />
            </div>
          </div>
          <ConnectButton />
          <div className="mt-6 text-sm text-gray-500">
            <p>Supported networks: Sepolia Testnet</p>
          </div>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <GraphQLDashboardOverview />;
      case 'create':
        return <GraphQLGuaranteeWizard />;
      case 'history':
        return <GraphQLTransactionHistory />;
      case 'analytics':
        return <GraphQLAnalytics />;
      default:
        return <GraphQLDashboardOverview />;
    }
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab as ActiveTab);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        <Sidebar
          navigation={navigation}
          activeTab={activeTab}
          onTabChange={handleTabChange}
        />
        <div className="flex-1 flex flex-col">
          <Header />
          <main className="flex-1 overflow-y-auto">
            {renderContent()}
          </main>
        </div>
      </div>
    </div>
  );
}
