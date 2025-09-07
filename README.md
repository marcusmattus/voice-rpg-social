# 🎮 VoiceRPG Social Network

A voice-only RPG-style social network with secure VoiceID authentication, blockchain rewards, and immersive voice chat experiences.

## ✨ Features

### 🔐 Secure VoiceID Authentication
- Voice enrollment with passphrase recording
- Voice embedding generation and storage
- Soulbound VoiceID NFTs minted on Base Sepolia
- Blockchain-based identity verification

### 🎪 Voice Chat Rooms
- **Mini Chats**: Small group conversations (up to 10 users)
- **Stages**: Broadcast rooms with speaker queues (up to 100 users)
- Real-time WebSocket connections for voice coordination
- Speaking status detection and visual indicators
- Push-to-talk controls with mute/deafen options

### 🏆 RPG Quest System
- Dynamic quest generation and tracking
- XP rewards for social activities
- Level progression system
- $GAMI token integration on Base Sepolia testnet
- Quest completion celebrations

### 🤖 AI-Powered Agents
- ANAM AI integration for interactive personas
- Quest Master Voxy - Fantasy RPG quest giver
- Concierge Agent - Platform guide and onboarding
- ElevenLabs voice synthesis integration

### ⛓️ Blockchain Integration
- Base Sepolia testnet deployment
- Smart contracts for VoiceID721 and GamiXPBridge
- WalletConnect authentication
- Soulbound NFT minting for voice identity

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL database
- Redis server
- Base Sepolia testnet wallet with funds
- API keys for ANAM and ElevenLabs

### 1. Clone Repository
```bash
git clone <repository-url>
cd voice-rpg-social
```

### 2. Backend Setup
```bash
cd api
npm install

# Configure environment variables
cp .env.example .env
# Edit .env with your database and API credentials

# Start the backend
npm run start:dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install

# Configure environment variables
cp .env.local.example .env.local
# Add your WalletConnect Project ID

# Start the frontend
npm run dev
```

### 4. Smart Contract Deployment
```bash
cd api/contracts

# Configure your private key in .env
# Deploy to Base Sepolia
npx hardhat run scripts/deploy.js --network baseSepolia
```

### 5. Database Setup
The backend will automatically create database tables on first run using TypeORM migrations.

## 🏗️ Architecture

### Frontend (Next.js + TypeScript)
- **Framework**: Next.js 15 with App Router
- **Styling**: Tailwind CSS
- **Web3**: Wagmi + Viem for blockchain interactions
- **Real-time**: Socket.io-client for voice room coordination
- **Audio**: Web Audio API for voice processing

### Backend (NestJS + TypeScript)
- **Framework**: NestJS with Express
- **Database**: PostgreSQL with TypeORM
- **Cache**: Redis for session management
- **Real-time**: Socket.io for voice room coordination
- **Voice Processing**: Custom voice embedding system (MVP implementation)

### Smart Contracts (Solidity)
- **VoiceID721**: Soulbound NFT for voice identity
- **GamiXPBridge**: XP tracking and $GAMI token bridge
- **Network**: Base Sepolia testnet

### External Services
- **ANAM AI**: Interactive voice agents
- **ElevenLabs**: Text-to-speech and voice synthesis
- **WalletConnect**: Wallet authentication
- **Base Sepolia**: Ethereum L2 testnet

## 🎯 Demo Scenario

1. **Connect Wallet**: Use WalletConnect to authenticate
2. **Voice Enrollment**: Record passphrase 3 times to create VoiceID
3. **NFT Minting**: Receive soulbound VoiceID NFT on Base Sepolia
4. **Join Lobby**: Browse and create voice rooms
5. **Voice Interaction**: Join mini chats or host stages
6. **Quest Completion**: Complete social quests for XP rewards
7. **AI Interaction**: Chat with ANAM agents for guidance
8. **Token Conversion**: Convert XP to $GAMI tokens

## 📁 Project Structure

```
voice-rpg-social/
├── api/                    # NestJS Backend
│   ├── src/
│   │   ├── voice/         # Voice enrollment & verification
│   │   ├── rooms/         # Voice room management
│   │   ├── quests/        # Quest system & XP tracking
│   │   ├── anam/          # ANAM AI agent integration
│   │   └── entities/      # Database entities
│   └── contracts/         # Smart contracts
├── frontend/              # Next.js Frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── lib/          # Utility libraries
│   │   └── app/          # Next.js app router
└── README.md
```

## 🔧 Configuration

### Environment Variables

**Backend (.env)**:
```bash
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=postgres
DATABASE_PASSWORD=password
DATABASE_NAME=voice_rpg_db
REDIS_HOST=localhost
REDIS_PORT=6379
JWT_SECRET=your-secret-key
ANAM_API_KEY=your-anam-api-key
ELEVENLABS_API_KEY=your-elevenlabs-key
BASE_SEPOLIA_RPC_URL=https://sepolia.base.org
PRIVATE_KEY=your-private-key
```

**Frontend (.env.local)**:
```bash
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your-project-id
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## 🎤 Voice Features

### Voice Enrollment
- Records 3 samples of a standard passphrase
- Generates voice embeddings (simplified for MVP)
- Stores embeddings securely in database
- Mints soulbound VoiceID NFT on blockchain

### Voice Room Features
- Real-time speaking detection using Web Audio API
- Visual speaking indicators for all participants
- Mute/unmute controls with server synchronization
- Room capacity management
- Host controls for stage rooms

### Voice Verification
- Compares new recordings to stored embeddings
- Confidence scoring for voice matches
- Threshold-based authentication decisions

## 🏆 Quest System

### Quest Types
1. **Voice Enrollment**: Complete initial voice setup (50 XP)
2. **Social Butterfly**: Join and stay in mini chats (75 XP)
3. **Stage Commander**: Host stages with multiple listeners (100 XP)
4. **Daily Grind**: Earn 100 XP in a single day (150 XP bonus)

### XP & Rewards
- XP earned through quest completion and social activities
- Level progression every 100 XP
- 1000 XP = 1 $GAMI token conversion rate
- Blockchain integration for verifiable rewards

## 🤖 AI Agent Integration

### ANAM Agents
- **Quest Master Voxy**: Fantasy-themed quest giver with theatrical personality
- **Concierge Agent**: Platform guide for onboarding and feature explanation
- **Custom Agents**: Configurable personalities for different contexts

### Agent Capabilities
- Natural voice conversations using ANAM's AI models
- Context-aware responses about platform features
- Quest assignment and completion celebrations
- Interactive onboarding experiences

## ⛓️ Blockchain Features

### Smart Contracts
- **VoiceID721**: ERC-721 soulbound tokens for voice identity
- **GamiXPBridge**: XP tracking and token conversion system
- Deployed on Base Sepolia testnet for low fees

### Blockchain Integration
- Wallet connection via WalletConnect
- Automated NFT minting for voice enrollment
- XP tracking with blockchain verification
- Future $GAMI token distribution

## 🚀 Deployment

### Production Checklist
- [ ] Configure production database
- [ ] Set up Redis cluster
- [ ] Deploy smart contracts to mainnet
- [ ] Configure production API keys
- [ ] Set up CDN for static assets
- [ ] Configure monitoring and logging
- [ ] Set up backup systems

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is built for hackathon demonstration purposes. See LICENSE file for details.

## 🔗 Links

- **Demo**: [Live Demo URL]
- **Smart Contracts**: Base Sepolia Explorer links
- **Documentation**: Additional technical documentation
- **Discord**: Community server for support

---

Built with ❤️ for the hackathon demo featuring voice-only social interactions, blockchain authentication, and AI-powered experiences.