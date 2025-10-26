# GVGF Dashboard - Global Value Guarantee Fabric

A professional B2B dashboard for cross-border payment guarantees with PYUSD escrow and FX protection.

## Features

- **Dashboard Overview**: Real-time metrics, active guarantees, and FX charts
- **Guarantee Creation Wizard**: Step-by-step process to create payment guarantees
- **Smart Contract Integration**: Direct interaction with Sepolia testnet contracts
- **FX Protection**: Pyth Network integration for real-time FX rates
- **NFT Guarantees**: Each guarantee is represented as an NFT
- **Transaction History**: Complete audit trail of all guarantee activities

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **Web3**: wagmi, viem, RainbowKit
- **Charts**: Recharts
- **Smart Contracts**: Solidity (deployed on Sepolia)

## Contract Addresses (Sepolia Testnet)

- **ROSE Engine**: `0x496a7d795c4E37b6CD50a8b403537e6e5847ce58`
- **Settlement Escrow**: `0xCc4a50E8615627a4A63f2f1395D747402b0c68fb`
- **Guarantee NFT**: `0xE2736bD9995B5f3A5c86c5CE3b7394eBe1642f01`

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- MetaMask or compatible Web3 wallet
- Sepolia ETH for gas fees
- PYUSD on Sepolia testnet

### Installation

1. **Clone and install dependencies**:
```bash
npm install
```

2. **Set up environment variables**:
Copy `.env.local` and add your API keys:
```bash
# Required for wallet connections
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id_here

# Optional: For better RPC performance
NEXT_PUBLIC_ALCHEMY_ID=your_alchemy_api_key_here
```

3. **Run the development server**:
```bash
npm run dev
```

4. **Open your browser**:
Navigate to [http://localhost:3000](http://localhost:3000)

### Getting Test Tokens

1. **Sepolia ETH**: Get from [Sepolia Faucet](https://sepoliafaucet.com/)
2. **PYUSD**: Use the test PYUSD contract or faucet (if available)

## How It Works

### 1. Create Guarantee
- Enter recipient address and payment amount
- Set Time-To-Settlement (TTS) duration
- Choose FX pair for protection
- System calculates Settlement Guarantee Premium (SGP)

### 2. Premium Calculation
- **Base Fee**: 0.10% of principal amount
- **Time Factor**: Based on TTS duration
- **Tranche A**: 60% of SGP for FX protection
- **Tranche B**: 40% of SGP for MIN claims

### 3. Escrow & Protection
- PYUSD locked in smart contract escrow
- FX rate locked at initiation via Pyth Network
- NFT minted representing the guarantee
- Automatic settlement after TTS expires

### 4. Settlement
- Anyone can trigger settlement after TTS
- FX protection applied if rates moved unfavorably
- Recipient receives principal + any FX compensation
- Remaining tranches can be reclaimed by payer

## Smart Contract Architecture

### ROSEnginePyth
- Calculates SGP based on principal, TTS, and FX data
- Integrates with Pyth Network for real-time FX rates
- Determines tranche allocation (60/40 split)

### SettlementEscrow
- Main contract handling guarantee lifecycle
- Locks PYUSD in escrow during TTS period
- Executes settlements with FX protection
- Handles MIN claims via attestor

### GuaranteeNFT
- ERC721 contract for guarantee representation
- Stores metadata about each guarantee
- Transferable ownership of guarantee rights

## Key Components

### Dashboard
- **MetricsCards**: Real-time statistics and KPIs
- **ActiveGuarantees**: List of current active guarantees
- **FXChart**: Live FX rate visualization
- **RecentActivity**: Transaction history feed

### Guarantee Wizard
- **BasicInfoStep**: Collect guarantee parameters
- **PremiumPreview**: Show SGP calculation and risks
- **ConfirmationStep**: Handle approvals and submission

### Transaction Management
- **TransactionHistory**: Searchable guarantee history
- **StatusTracking**: Real-time status updates
- **Settlement Actions**: Execute settlements when ready

## Development

### Project Structure
```
src/
├── app/                 # Next.js app router
├── components/          # React components
│   ├── dashboard/       # Dashboard components
│   ├── guarantee/       # Guarantee wizard
│   ├── history/         # Transaction history
│   └── layout/          # Layout components
├── lib/                 # Utilities and config
│   ├── contracts.ts     # Contract ABIs and addresses
│   ├── utils.ts         # Helper functions
│   └── wagmi.ts         # Web3 configuration
└── types/               # TypeScript definitions
```

### Key Scripts
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
```

## Security Considerations

- All contract interactions require user approval
- PYUSD spending limits enforced
- Time-locked settlements prevent premature execution
- Multi-signature support for attestor functions
- Comprehensive error handling and validation

## Roadmap

- [ ] Multi-chain support (Ethereum mainnet, Polygon)
- [ ] Advanced analytics and reporting
- [ ] Batch guarantee operations
- [ ] Mobile-responsive improvements
- [ ] Integration with more FX data providers
- [ ] Automated settlement bots
- [ ] Insurance pool integration

## Support

For technical support or questions:
- Check the [Issues](https://github.com/your-repo/issues) page
- Review smart contract documentation
- Test on Sepolia before mainnet deployment

## License

MIT License - see LICENSE file for details.
