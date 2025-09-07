import React, { useState, useEffect } from 'react';
import PixelWorld from '@/components/PixelWorld';
import GameHUD from '@/components/GameHUD';
import VoiceRoom from '@/components/VoiceRoom';
import QuestSystem from '@/components/QuestSystem';
import { useWorldState } from '@/hooks/useWorldState';

export default function GamePage() {
  const [gameState, setGameState] = useState<'world' | 'voice'>('world');
  const [currentRoom, setCurrentRoom] = useState<string | null>(null);
  const [playerStats, setPlayerStats] = useState({
    xp: 0,
    level: 1,
    completedQuests: [] as string[]
  });

  const worldState = useWorldState();

  const enterVoiceRoom = (roomId: string) => {
    setCurrentRoom(roomId);
    setGameState('voice');
  };

  const exitVoiceRoom = () => {
    setCurrentRoom(null);
    setGameState('world');
  };

  const completeQuest = (questId: string, xpReward: number) => {
    setPlayerStats(prev => ({
      ...prev,
      xp: prev.xp + xpReward,
      level: Math.floor((prev.xp + xpReward) / 100) + 1,
      completedQuests: [...prev.completedQuests, questId]
    }));
  };

  useEffect(() => {
    // Load saved game state from localStorage
    const savedStats = localStorage.getItem('voiceRPG_playerStats');
    if (savedStats) {
      setPlayerStats(JSON.parse(savedStats));
    }
  }, []);

  useEffect(() => {
    // Save game state to localStorage
    localStorage.setItem('voiceRPG_playerStats', JSON.stringify(playerStats));
  }, [playerStats]);

  return (
    <div className="min-h-screen bg-[#0B1021] text-[#E6E6E6] font-mono overflow-hidden">
      {gameState === 'world' ? (
        <div className="relative w-full h-screen">
          <PixelWorld 
            worldState={worldState}
            onEnterPortal={enterVoiceRoom}
            playerStats={playerStats}
          />
          <GameHUD 
            playerStats={playerStats}
            worldState={worldState}
          />
          <QuestSystem 
            playerStats={playerStats}
            onQuestComplete={completeQuest}
            worldState={worldState}
          />
        </div>
      ) : (
        <VoiceRoom 
          roomId={currentRoom!}
          onExit={exitVoiceRoom}
          onQuestComplete={completeQuest}
        />
      )}
      
      {/* Pixel-style loading overlay */}
      <style jsx global>{`
        * {
          image-rendering: pixelated;
          image-rendering: -moz-crisp-edges;
          image-rendering: crisp-edges;
        }
        
        .pixel-font {
          font-family: 'Courier New', monospace;
          font-weight: bold;
        }
        
        .pixel-border {
          border: 2px solid #6C5CE7;
          border-image: url("data:image/svg+xml,%3csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3e%3cpath d='m0,0 L0,100 L100,100 L100,0 Z' fill='none' stroke='%236C5CE7' stroke-width='2'/%3e%3c/svg%3e") 2;
        }
      `}</style>
    </div>
  );
}