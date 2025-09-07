import React, { useRef, useEffect, useState } from 'react';
import Player from './Player';

interface Portal {
  id: string;
  x: number;
  y: number;
  type: 'stage' | 'miniChat';
  name: string;
}

interface WorldState {
  worldState?: {
    interactedNPCs?: string[];
  };
}

interface PlayerStats {
  xp: number;
  level: number;
  completedQuests: string[];
}

interface PixelWorldProps {
  worldState: WorldState;
  onEnterPortal: (roomId: string) => void;
  playerStats: PlayerStats;
}

const TILE_SIZE = 16;
const WORLD_WIDTH = 50;
const WORLD_HEIGHT = 30;

const PORTALS: Portal[] = [
  { id: 'stage_1', x: 10, y: 8, type: 'stage', name: 'Main Stage' },
  { id: 'mini_1', x: 25, y: 15, type: 'miniChat', name: 'Chat Plaza' },
  { id: 'stage_2', x: 40, y: 20, type: 'stage', name: 'Open Mic' }
];

export default function PixelWorld({ worldState, onEnterPortal, playerStats }: PixelWorldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [playerPos, setPlayerPos] = useState({ x: 400, y: 300 });
  const [cameraPos, setCameraPos] = useState({ x: 0, y: 0 });
  const [nearPortal, setNearPortal] = useState<Portal | null>(null);
  const [showAnamDialog, setShowAnamDialog] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = 800;
    canvas.height = 600;

    // Disable image smoothing for pixel-perfect rendering
    ctx.imageSmoothingEnabled = false;

    // Clear canvas
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid background
    ctx.strokeStyle = '#16213e';
    ctx.lineWidth = 1;
    for (let x = 0; x < WORLD_WIDTH; x++) {
      for (let y = 0; y < WORLD_HEIGHT; y++) {
        const screenX = x * TILE_SIZE - cameraPos.x;
        const screenY = y * TILE_SIZE - cameraPos.y;
        ctx.strokeRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
      }
    }

    // Draw portals
    PORTALS.forEach(portal => {
      const screenX = portal.x * TILE_SIZE - cameraPos.x;
      const screenY = portal.y * TILE_SIZE - cameraPos.y;
      
      // Portal base
      ctx.fillStyle = portal.type === 'stage' ? '#F9CA24' : '#00D1B2';
      ctx.fillRect(screenX, screenY, TILE_SIZE * 2, TILE_SIZE * 2);
      
      // Portal glow effect
      ctx.fillStyle = portal.type === 'stage' ? '#F9CA2440' : '#00D1B240';
      ctx.fillRect(screenX - 4, screenY - 4, TILE_SIZE * 2 + 8, TILE_SIZE * 2 + 8);
      
      // Portal icon
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        portal.type === 'stage' ? '🎤' : '💬',
        screenX + TILE_SIZE,
        screenY + TILE_SIZE + 4
      );
    });

    // Draw ANAM NPC
    const anamX = 15 * TILE_SIZE - cameraPos.x;
    const anamY = 12 * TILE_SIZE - cameraPos.y;
    ctx.fillStyle = '#6C5CE7';
    ctx.fillRect(anamX, anamY, TILE_SIZE, TILE_SIZE);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('A', anamX + TILE_SIZE/2, anamY + TILE_SIZE/2 + 3);

    // Check proximity to portals
    const playerTileX = Math.floor(playerPos.x / TILE_SIZE);
    const playerTileY = Math.floor(playerPos.y / TILE_SIZE);
    
    const closePortal = PORTALS.find(portal => 
      Math.abs(portal.x - playerTileX) <= 2 && Math.abs(portal.y - playerTileY) <= 2
    );
    
    setNearPortal(closePortal || null);

    // Check proximity to ANAM
    if (Math.abs(15 - playerTileX) <= 2 && Math.abs(12 - playerTileY) <= 2) {
      setShowAnamDialog(true);
    } else {
      setShowAnamDialog(false);
    }

  }, [playerPos, cameraPos]);

  useEffect(() => {
    // Update camera to follow player
    setCameraPos({
      x: playerPos.x - 400,
      y: playerPos.y - 300
    });
  }, [playerPos]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'e' || e.key === 'E') {
        if (nearPortal) {
          onEnterPortal(nearPortal.id);
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [nearPortal, onEnterPortal]);

  return (
    <div className="relative w-full h-full">
      <canvas 
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ imageRendering: 'pixelated' }}
      />
      
      <Player 
        position={playerPos}
        onMove={setPlayerPos}
        cameraPos={cameraPos}
      />

      {/* Portal interaction prompt */}
      {nearPortal && (
        <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 bg-[#151A33] border-2 border-[#6C5CE7] px-4 py-2 pixel-font">
          <p className="text-[#E6E6E6] text-sm">Press E to enter {nearPortal.name}</p>
        </div>
      )}

      {/* ANAM Dialog */}
      {showAnamDialog && (
        <div className="absolute bottom-32 left-1/2 transform -translate-x-1/2 bg-[#151A33] border-2 border-[#6C5CE7] px-6 py-4 max-w-md pixel-font">
          <div className="text-[#F9CA24] text-sm mb-2">ANAM Guide:</div>
          <p className="text-[#E6E6E6] text-xs leading-relaxed">
            Welcome to the Voice Realm! Step on the glowing portals to join voice rooms. 
            Complete quests to earn XP and unlock new areas!
          </p>
          <div className="mt-2 text-[#00D1B2] text-xs">
            Current XP: {playerStats.xp} | Level: {playerStats.level}
          </div>
        </div>
      )}

      {/* Movement instructions */}
      <div className="absolute top-4 left-4 bg-[#151A33] border border-[#6C5CE7] px-3 py-2 pixel-font">
        <p className="text-[#E6E6E6] text-xs">WASD to move | E to interact</p>
      </div>
    </div>
  );
}