import React from 'react';

interface WorldState {
  getActiveQuests?: () => Quest[];
  getCompletedQuests?: () => Quest[];
}

interface Quest {
  id: string;
  title: string;
  description: string;
  progress: number;
  maxProgress: number;
  xpReward: number;
  completed: boolean;
}

interface GameHUDProps {
  playerStats: {
    xp: number;
    level: number;
    completedQuests: string[];
  };
  worldState: WorldState;
}

export default function GameHUD({ playerStats, worldState }: GameHUDProps) {
  const xpForNextLevel = playerStats.level * 100;
  const currentLevelXP = playerStats.xp % 100;
  const xpProgress = (currentLevelXP / 100) * 100;

  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Top HUD Bar */}
      <div className="absolute top-0 left-0 right-0 bg-[#151A33] border-b-2 border-[#6C5CE7] p-4 pointer-events-auto">
        <div className="flex items-center justify-between max-w-6xl mx-auto">
          {/* XP Bar */}
          <div className="flex items-center space-x-4">
            <div className="pixel-font text-[#F9CA24] text-sm">
              LVL {playerStats.level}
            </div>
            <div className="w-48 h-4 bg-[#0B1021] border border-[#6C5CE7] relative">
              <div 
                className="h-full bg-gradient-to-r from-[#6C5CE7] to-[#00D1B2] transition-all duration-300"
                style={{ width: `${xpProgress}%` }}
              />
              <div className="absolute inset-0 flex items-center justify-center text-xs pixel-font text-[#E6E6E6]">
                {currentLevelXP}/100 XP
              </div>
            </div>
            <div className="pixel-font text-[#00D1B2] text-sm">
              Total: {playerStats.xp}
            </div>
          </div>

          {/* Status Indicators */}
          <div className="flex items-center space-x-4">
            <div className="pixel-font text-xs text-[#E6E6E6]">
              Quests: {playerStats.completedQuests.length}
            </div>
            <div className="w-3 h-3 bg-[#2ED573] rounded-full animate-pulse" title="Online" />
          </div>
        </div>
      </div>

      {/* Mini Map */}
      <div className="absolute bottom-4 right-4 w-32 h-24 bg-[#151A33] border-2 border-[#6C5CE7] p-2 pointer-events-auto">
        <div className="text-xs pixel-font text-[#F9CA24] mb-1">Map</div>
        <div className="relative w-full h-full bg-[#0B1021] border border-[#6C5CE7]">
          {/* Player dot */}
          <div 
            className="absolute w-1 h-1 bg-[#6C5CE7] rounded-full"
            style={{
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)'
            }}
          />
          
          {/* Portal dots */}
          <div className="absolute w-1 h-1 bg-[#F9CA24] rounded-full" style={{ left: '20%', top: '30%' }} />
          <div className="absolute w-1 h-1 bg-[#00D1B2] rounded-full" style={{ left: '60%', top: '60%' }} />
          <div className="absolute w-1 h-1 bg-[#F9CA24] rounded-full" style={{ left: '80%', top: '70%' }} />
          
          {/* ANAM dot */}
          <div className="absolute w-1 h-1 bg-[#6C5CE7] rounded-full animate-pulse" style={{ left: '35%', top: '45%' }} />
        </div>
      </div>

      {/* Push-to-talk indicator */}
      <div className="absolute bottom-4 left-4 bg-[#151A33] border border-[#6C5CE7] px-3 py-2 pixel-font pointer-events-auto">
        <div className="text-[#E6E6E6] text-xs">
          Hold <span className="text-[#F9CA24]">SPACE</span> to talk
        </div>
      </div>
    </div>
  );
}