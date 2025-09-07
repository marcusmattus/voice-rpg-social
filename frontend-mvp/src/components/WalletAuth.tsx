import React from 'react';
import { usePrivy } from '@privy-io/react-auth';
import { Button } from '@/components/ui/button';

interface WalletAuthProps {
  onAuthenticated: (user: any) => void;
}

export default function WalletAuth({ onAuthenticated }: WalletAuthProps) {
  const { ready, authenticated, user, login, logout } = usePrivy();

  React.useEffect(() => {
    if (authenticated && user) {
      onAuthenticated(user);
    }
  }, [authenticated, user, onAuthenticated]);

  if (!ready) {
    return (
      <div className="min-h-screen bg-[#0B1021] flex items-center justify-center">
        <div className="bg-[#151A33] border-2 border-[#6C5CE7] p-8 pixel-font text-center">
          <div className="text-[#F9CA24] text-lg mb-4">Loading Wallet...</div>
          <div className="w-8 h-8 border-2 border-[#6C5CE7] border-t-transparent rounded-full animate-spin mx-auto"></div>
        </div>
      </div>
    );
  }

  if (authenticated) {
    return (
      <div className="absolute top-4 right-4 bg-[#151A33] border-2 border-[#6C5CE7] p-3 pixel-font z-50">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-[#6C5CE7] rounded-full flex items-center justify-center text-xs">
            {user?.wallet?.address?.slice(0, 2).toUpperCase()}
          </div>
          <div className="text-[#E6E6E6] text-xs">
            <div>Connected</div>
            <div className="text-[#00D1B2]">
              {user?.wallet?.address?.slice(0, 6)}...{user?.wallet?.address?.slice(-4)}
            </div>
          </div>
          <Button
            onClick={logout}
            size="sm"
            variant="outline"
            className="text-xs pixel-font border-[#FF4757] text-[#FF4757] hover:bg-[#FF4757] hover:text-white"
          >
            Logout
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B1021] flex items-center justify-center">
      <div className="bg-[#151A33] border-2 border-[#6C5CE7] p-8 max-w-md text-center pixel-font">
        <div className="text-4xl mb-6">🎮</div>
        <h1 className="text-[#F9CA24] text-2xl mb-4">Voice RPG Realm</h1>
        <p className="text-[#E6E6E6] text-sm mb-6 leading-relaxed">
          Connect your wallet to enter the pixel voice world. Create your VoiceID, 
          complete quests, and earn XP in this blockchain-powered social RPG.
        </p>
        
        <div className="space-y-4">
          <Button
            onClick={login}
            className="w-full pixel-font bg-[#6C5CE7] hover:bg-[#6C5CE7]/80 text-white border-2 border-[#6C5CE7]"
          >
            🔗 Connect Wallet
          </Button>
          
          <div className="text-xs text-[#E6E6E6]/70">
            Supports MetaMask, WalletConnect, and more
          </div>
        </div>

        <div className="mt-8 p-4 bg-[#0B1021] border border-[#00D1B2] rounded">
          <div className="text-[#00D1B2] text-xs mb-2">🎯 What's Next:</div>
          <ul className="text-xs text-[#E6E6E6] text-left space-y-1">
            <li>• Create your unique VoiceID NFT</li>
            <li>• Explore the pixel open world</li>
            <li>• Join voice rooms and stages</li>
            <li>• Complete quests for XP rewards</li>
            <li>• Interact with ANAM AI agents</li>
          </ul>
        </div>
      </div>
    </div>
  );
}