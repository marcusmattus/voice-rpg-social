'use client';

import { useState } from 'react';
import { useAccount } from 'wagmi';
import AuthButton from '@/components/AuthButton';
import VoiceEnrollment from '@/components/VoiceEnrollment';
import RoomLobby from '@/components/RoomLobby';
import VoiceRoom from '@/components/VoiceRoom';
import RPGWorld from '@/components/RPGWorld';
import QuestTracker from '@/components/QuestTracker';
import VoiceStudio from '@/components/VoiceStudio';

type AppState = 'landing' | 'enrollment' | 'lobby' | 'room' | 'rpg-world' | 'quests' | 'studio';

interface Room {
  id: string;
  name: string;
  description: string;
  type: 'mini_chat' | 'stage' | 'tavern' | 'wilderness' | 'castle';
  currentParticipants: number;
  maxParticipants: number;
  participants?: Array<{
    id: string;
    name: string;
    type: 'player' | 'npc';
    x: number;
    y: number;
  }>;
  world?: string;
  host?: {
    id: string;
    username: string;
    walletAddress: string;
  };
  createdAt: string;
}

export default function Home() {
  const { isConnected } = useAccount();
  const [currentState, setCurrentState] = useState<AppState>('landing');
  const [currentRoom, setCurrentRoom] = useState<Room | null>(null);
  const [hasVoiceID, setHasVoiceID] = useState(false);

  const handleVoiceEnrollmentComplete = (voiceId: string) => {
    setHasVoiceID(true);
    setCurrentState('lobby');
    console.log('Voice enrollment completed:', voiceId);
  };

  const handleJoinRoom = (room: Room) => {
    setCurrentRoom(room);
    // Use RPG world for themed rooms, legacy voice room for others
    if (room.type === 'tavern' || room.type === 'wilderness' || room.type === 'castle' || room.world) {
      setCurrentState('rpg-world');
    } else {
      setCurrentState('room');
    }
  };

  const handleLeaveRoom = () => {
    setCurrentRoom(null);
    setCurrentState('lobby');
  };

  if (currentState === 'room' && currentRoom) {
    return <VoiceRoom room={currentRoom} onLeave={handleLeaveRoom} />;
  }

  if (currentState === 'rpg-world' && currentRoom) {
    return <RPGWorld room={currentRoom} onLeave={handleLeaveRoom} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🎮</span>
              <h1 className="text-xl font-bold text-gray-800">VoiceRPG Social</h1>
            </div>

            <div className="flex items-center gap-4">
              {isConnected && hasVoiceID && (
                <div className="flex gap-2">
                  <button
                    onClick={() => setCurrentState('lobby')}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                      currentState === 'lobby'
                        ? 'bg-blue-500 text-white'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    🏠 Lobby
                  </button>
                  <button
                    onClick={() => setCurrentState('quests')}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                      currentState === 'quests'
                        ? 'bg-purple-500 text-white'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    🗡️ Quests
                  </button>
                  <button
                    onClick={() => setCurrentState('studio')}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                      currentState === 'studio'
                        ? 'bg-green-500 text-white'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    🎤 Studio
                  </button>
                </div>
              )}
              <AuthButton />
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main>
        {currentState === 'landing' && (
          <div className="max-w-4xl mx-auto px-6 py-12 text-center">
            {/* Hero Section */}
            <div className="mb-12">
              <div className="text-6xl mb-4">🎭🎤</div>
              <h1 className="text-4xl md:text-6xl font-bold text-gray-800 mb-6">
                Welcome to VoiceRPG Social
              </h1>
              <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
                The world's first voice-only RPG social network with secure VoiceID authentication, 
                blockchain rewards, and immersive voice chat experiences.
              </p>

              {!isConnected ? (
                <div className="bg-white rounded-xl p-8 shadow-lg max-w-md mx-auto">
                  <h3 className="text-xl font-semibold mb-4">Ready to start your adventure?</h3>
                  <AuthButton />
                  <p className="text-sm text-gray-500 mt-4">
                    Connect your wallet to begin voice enrollment and join the community!
                  </p>
                </div>
              ) : (
                <div className="bg-white rounded-xl p-8 shadow-lg max-w-md mx-auto">
                  <h3 className="text-xl font-semibold mb-4">🎯 Next Step: Voice Enrollment</h3>
                  <button
                    onClick={() => setCurrentState('enrollment')}
                    className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
                  >
                    🎤 Enroll Your Voice
                  </button>
                  <p className="text-sm text-gray-500 mt-4">
                    Create your secure VoiceID to access all platform features!
                  </p>
                </div>
              )}
            </div>

            {/* Features Grid */}
            <div className="grid md:grid-cols-3 gap-8 mb-12">
              <div className="bg-white p-6 rounded-xl shadow-lg">
                <div className="text-4xl mb-4">🔐</div>
                <h3 className="font-bold text-lg mb-2">Secure VoiceID</h3>
                <p className="text-gray-600">
                  Blockchain-based voice authentication with soulbound NFTs on Base Sepolia
                </p>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-lg">
                <div className="text-4xl mb-4">🎪</div>
                <h3 className="font-bold text-lg mb-2">Voice Rooms</h3>
                <p className="text-gray-600">
                  Mini chats for intimate conversations and stages for larger broadcasts
                </p>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-lg">
                <div className="text-4xl mb-4">🏆</div>
                <h3 className="font-bold text-lg mb-2">RPG Quests</h3>
                <p className="text-gray-600">
                  Complete social quests, earn XP, and convert to $GAMI tokens
                </p>
              </div>
            </div>

            {/* Demo Scenario */}
            <div className="bg-gradient-to-r from-purple-100 to-blue-100 rounded-xl p-6">
              <h3 className="font-bold text-xl mb-4">🎬 Demo Scenario</h3>
              <div className="text-left max-w-2xl mx-auto space-y-3 text-gray-700">
                <p>✅ Connect wallet & enroll voice</p>
                <p>✅ Mint soulbound VoiceID NFT</p>
                <p>✅ Join mini chat rooms</p>
                <p>✅ Host stage with listeners</p>
                <p>✅ Complete RPG quests</p>
                <p>✅ Earn XP & $GAMI rewards</p>
                <p>✅ Chat with ANAM AI agents</p>
              </div>
            </div>
          </div>
        )}

        {currentState === 'enrollment' && (
          <div className="max-w-4xl mx-auto px-6 py-12">
            <VoiceEnrollment onEnrollmentComplete={handleVoiceEnrollmentComplete} />
          </div>
        )}

        {currentState === 'lobby' && hasVoiceID && (
          <RoomLobby onJoinRoom={handleJoinRoom} />
        )}

        {currentState === 'quests' && hasVoiceID && (
          <QuestTracker />
        )}

        {currentState === 'studio' && hasVoiceID && (
          <VoiceStudio />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-8 mt-12">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <div className="flex justify-center items-center gap-2 mb-4">
            <span className="text-2xl">🎮</span>
            <h3 className="text-xl font-bold">VoiceRPG Social</h3>
          </div>
          <p className="text-gray-400 mb-4">
            Built for hackathon demo • Base Sepolia Testnet • Voice-only social RPG
          </p>
          <div className="flex justify-center gap-4 text-sm text-gray-400">
            <span>🔗 WalletConnect</span>
            <span>🎤 ANAM AI</span>
            <span>🔊 ElevenLabs</span>
            <span>⛓️ Base Sepolia</span>
          </div>
        </div>
      </footer>
    </div>
  );
}