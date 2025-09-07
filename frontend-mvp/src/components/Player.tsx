import React, { useEffect, useState } from 'react';

interface PlayerProps {
  position: { x: number; y: number };
  onMove: (pos: { x: number; y: number }) => void;
  cameraPos: { x: number; y: number };
}

const MOVE_SPEED = 2;
const TILE_SIZE = 16;

export default function Player({ position, onMove, cameraPos }: PlayerProps) {
  const [keys, setKeys] = useState<Set<string>>(new Set());
  const [facing, setFacing] = useState<'up' | 'down' | 'left' | 'right'>('down');
  const [isMoving, setIsMoving] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
        setKeys(prev => new Set(prev).add(key));
      }
      if (key === ' ') {
        e.preventDefault();
        setIsSpeaking(true);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      setKeys(prev => {
        const newKeys = new Set(prev);
        newKeys.delete(key);
        return newKeys;
      });
      if (key === ' ') {
        setIsSpeaking(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  useEffect(() => {
    const movePlayer = () => {
      let newX = position.x;
      let newY = position.y;
      let newFacing = facing;
      let moving = false;

      if (keys.has('w') || keys.has('arrowup')) {
        newY -= MOVE_SPEED;
        newFacing = 'up';
        moving = true;
      }
      if (keys.has('s') || keys.has('arrowdown')) {
        newY += MOVE_SPEED;
        newFacing = 'down';
        moving = true;
      }
      if (keys.has('a') || keys.has('arrowleft')) {
        newX -= MOVE_SPEED;
        newFacing = 'left';
        moving = true;
      }
      if (keys.has('d') || keys.has('arrowright')) {
        newX += MOVE_SPEED;
        newFacing = 'right';
        moving = true;
      }

      // Boundary checking
      newX = Math.max(TILE_SIZE, Math.min(newX, 50 * TILE_SIZE - TILE_SIZE));
      newY = Math.max(TILE_SIZE, Math.min(newY, 30 * TILE_SIZE - TILE_SIZE));

      // Snap to grid for pixel-perfect movement
      newX = Math.round(newX / 2) * 2;
      newY = Math.round(newY / 2) * 2;

      if (newX !== position.x || newY !== position.y) {
        onMove({ x: newX, y: newY });
      }

      setFacing(newFacing);
      setIsMoving(moving);
    };

    const interval = setInterval(movePlayer, 16); // ~60fps
    return () => clearInterval(interval);
  }, [keys, position, onMove, facing]);

  const screenX = position.x - cameraPos.x;
  const screenY = position.y - cameraPos.y;

  return (
    <div className="absolute pointer-events-none">
      {/* Player avatar */}
      <div
        className={`absolute w-4 h-4 transition-all duration-75 ${
          isSpeaking ? 'ring-2 ring-[#00D1B2] ring-opacity-75' : ''
        }`}
        style={{
          left: screenX - 8,
          top: screenY - 8,
          transform: 'scale(2)',
          imageRendering: 'pixelated'
        }}
      >
        {/* Player sprite - simple colored square with direction indicator */}
        <div className="w-full h-full bg-[#6C5CE7] relative">
          {/* Direction indicator */}
          <div 
            className={`absolute w-1 h-1 bg-[#E6E6E6] ${
              facing === 'up' ? 'top-0 left-1/2 transform -translate-x-1/2' :
              facing === 'down' ? 'bottom-0 left-1/2 transform -translate-x-1/2' :
              facing === 'left' ? 'left-0 top-1/2 transform -translate-y-1/2' :
              'right-0 top-1/2 transform -translate-y-1/2'
            }`}
          />
          
          {/* Movement animation */}
          {isMoving && (
            <div className="absolute inset-0 bg-[#6C5CE7] opacity-75 animate-pulse" />
          )}
        </div>
      </div>

      {/* Speaking indicator ring */}
      {isSpeaking && (
        <div
          className="absolute border-2 border-[#00D1B2] rounded-full animate-pulse"
          style={{
            left: screenX - 16,
            top: screenY - 16,
            width: 32,
            height: 32,
          }}
        />
      )}

      {/* Push-to-talk hint */}
      {isSpeaking && (
        <div
          className="absolute bg-[#151A33] border border-[#00D1B2] px-2 py-1 text-xs pixel-font text-[#00D1B2]"
          style={{
            left: screenX - 30,
            top: screenY - 40,
          }}
        >
          Speaking...
        </div>
      )}
    </div>
  );
}