import React from 'react';

interface PYUSDLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showText?: boolean;
}

const sizeClasses = {
  xs: 'w-4 h-4',
  sm: 'w-5 h-5',
  md: 'w-6 h-6',
  lg: 'w-8 h-8',
  xl: 'w-12 h-12'
};

const textSizeClasses = {
  xs: 'text-xs',
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg',
  xl: 'text-xl'
};

export function PYUSDLogo({ size = 'md', className = '', showText = false }: PYUSDLogoProps) {
  const logoUrl = 'https://cryptologos.cc/logos/paypal-usd-pyusd-logo.png?v=040';
  
  return (
    <div className={`inline-flex items-center ${className}`}>
      <img
        src={logoUrl}
        alt="PayPal USD (PYUSD)"
        className={`${sizeClasses[size]} object-contain`}
        crossOrigin="anonymous"
      />
      {showText && (
        <span className={`ml-2 font-medium text-gray-700 ${textSizeClasses[size]}`}>
          PYUSD
        </span>
      )}
    </div>
  );
}

// Utility component for displaying amounts with PYUSD logo
interface PYUSDAmountProps {
  amount: string | number;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showLogo?: boolean;
}

export function PYUSDAmount({ amount, size = 'md', className = '', showLogo = true }: PYUSDAmountProps) {
  return (
    <div className={`inline-flex items-center ${className}`}>
      {showLogo && <PYUSDLogo size={size} className="mr-1" />}
      <span className={`font-medium ${textSizeClasses[size]}`}>
        {typeof amount === 'number' ? amount.toLocaleString() : amount} PYUSD
      </span>
    </div>
  );
}
