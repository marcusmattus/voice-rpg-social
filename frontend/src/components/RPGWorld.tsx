'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useAccount } from 'wagmi';

interface Player {
  id: string;
  name: string;
  type: 'player' | 'npc';
  x: number;
  y: number;
  speaking?: boolean;
  joinedAt?: string;
}

interface Room {
  id: string;
  name: string;
  type: string;
  description: string;
  participants?: Player[];
  maxParticipants: number;
  world?: string;
  createdAt: string;
}

interface RPGWorldProps {
  room: Room;
  onLeave: () => void;
}

const WORLD_BACKGROUNDS = {
  tavern: {
    background: 'linear-gradient(45deg, #4a3728 0%, #8b4513 50%, #654321 100%)',
    elements: [
      { type: 'bar', x: 100, y: 100, width: 200, height: 60 },
      { type: 'fireplace', x: 50, y: 250, width: 80, height: 100 },
      { type: 'table', x: 250, y: 180, width: 60, height: 60 },
      { type: 'table', x: 350, y: 220, width: 60, height: 60 },
      { type: 'stairs', x: 400, y: 50, width: 50, height: 80 }
    ]
  },
  forest: {
    background: 'linear-gradient(45deg, #2d5016 0%, #4a7c59 50%, #228b22 100%)',
    elements: [
      { type: 'tree', x: 80, y: 120, width: 40, height: 60 },
      { type: 'tree', x: 200, y: 80, width: 50, height: 70 },
      { type: 'tree', x: 350, y: 160, width: 45, height: 65 },
      { type: 'rock', x: 150, y: 200, width: 30, height: 25 },
      { type: 'bush', x: 300, y: 250, width: 40, height: 30 }
    ]
  },
  castle: {
    background: 'linear-gradient(45deg, #696969 0%, #a9a9a9 50%, #dcdcdc 100%)',
    elements: [
      { type: 'throne', x: 200, y: 80, width: 80, height: 60 },
      { type: 'pillar', x: 100, y: 50, width: 30, height: 120 },
      { type: 'pillar', x: 350, y: 50, width: 30, height: 120 },
      { type: 'carpet', x: 150, y: 150, width: 180, height: 100 }
    ]
  }
};

export default function RPGWorld({ room, onLeave }: RPGWorldProps) {
  const { address } = useAccount();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [playerPosition, setPlayerPosition] = useState({ x: 200, y: 200 });
  const [isMoving, setIsMoving] = useState(false);
  const [targetPosition, setTargetPosition] = useState<{x: number, y: number} | null>(null);
  const [nearbyPlayers, setNearbyPlayers] = useState<Player[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const animationRef = useRef<number>();

  const worldType = room.world || room.type;
  const worldConfig = WORLD_BACKGROUNDS[worldType as keyof typeof WORLD_BACKGROUNDS] || WORLD_BACKGROUNDS.tavern;

  // Calculate distance between two points
  const calculateDistance = (p1: {x: number, y: number}, p2: {x: number, y: number}) => {
    return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
  };

  // Calculate voice volume based on distance (spatial audio simulation)
  const calculateVoiceVolume = (distance: number) => {
    const maxHearingDistance = 150;
    if (distance > maxHearingDistance) return 0;
    return Math.max(0, 1 - (distance / maxHearingDistance));
  };

  // Draw the RPG world
  useEffect(() => {
    const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw background
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    const bgConfig = worldConfig.background;
    if (bgConfig.includes('linear-gradient')) {
      // Parse gradient colors (simplified)
      if (worldType === 'tavern') {
        gradient.addColorStop(0, '#4a3728');
        gradient.addColorStop(0.5, '#8b4513');
        gradient.addColorStop(1, '#654321');
      } else if (worldType === 'forest' || worldType === 'wilderness') {
        gradient.addColorStop(0, '#2d5016');
        gradient.addColorStop(0.5, '#4a7c59');
        gradient.addColorStop(1, '#228b22');
      } else {
        gradient.addColorStop(0, '#696969');
        gradient.addColorStop(0.5, '#a9a9a9');
        gradient.addColorStop(1, '#dcdcdc');
      }
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw world elements
    worldConfig.elements.forEach(element => {
      ctx.save();
      
      switch (element.type) {
        case 'bar':
          ctx.fillStyle = '#8B4513';
          ctx.fillRect(element.x, element.y, element.width, element.height);
          ctx.fillStyle = '#DEB887';
          ctx.fillRect(element.x, element.y, element.width, 10);
          break;
          
        case 'fireplace':
          ctx.fillStyle = '#8B4513';
          ctx.fillRect(element.x, element.y, element.width, element.height);
          ctx.fillStyle = '#FF4500';
          ctx.fillRect(element.x + 20, element.y + 20, 40, 40);
          break;
          
        case 'table':
          ctx.fillStyle = '#8B4513';
          ctx.fillRect(element.x, element.y, element.width, element.height);
          break;
          
        case 'tree':
          // Tree trunk
          ctx.fillStyle = '#8B4513';
          ctx.fillRect(element.x + element.width/3, element.y + element.height/2, element.width/3, element.height/2);
          // Tree foliage
          ctx.fillStyle = '#228B22';
          ctx.beginPath();
          ctx.arc(element.x + element.width/2, element.y + element.height/3, element.width/2, 0, 2 * Math.PI);
          ctx.fill();
          break;
          
        case 'rock':
          ctx.fillStyle = '#696969';
          ctx.beginPath();
          ctx.ellipse(element.x + element.width/2, element.y + element.height/2, element.width/2, element.height/2, 0, 0, 2 * Math.PI);
          ctx.fill();
          break;
          
        case 'bush':
          ctx.fillStyle = '#006400';
          ctx.beginPath();
          ctx.arc(element.x + element.width/2, element.y + element.height/2, element.width/3, 0, 2 * Math.PI);
          ctx.fill();
          break;
          
        case 'throne':
          ctx.fillStyle = '#FFD700';
          ctx.fillRect(element.x, element.y, element.width, element.height);
          ctx.fillStyle = '#B8860B';
          ctx.fillRect(element.x + 10, element.y + 10, element.width - 20, element.height - 20);
          break;
          
        case 'pillar':
          ctx.fillStyle = '#DCDCDC';
          ctx.fillRect(element.x, element.y, element.width, element.height);
          ctx.fillStyle = '#C0C0C0';
          ctx.fillRect(element.x + 5, element.y, element.width - 10, element.height);
          break;
          
        case 'carpet':
          ctx.fillStyle = '#DC143C';
          ctx.fillRect(element.x, element.y, element.width, element.height);
          break;
      }
      
      ctx.restore();
    });

    // Draw all players
    (room.participants || []).forEach((player) => {
      const isCurrentPlayer = player.id === address;
      const distance = calculateDistance(playerPosition, player);
      
      ctx.save();
      
      // Draw player circle
      ctx.beginPath();
      ctx.arc(player.x, player.y, isCurrentPlayer ? 15 : 12, 0, 2 * Math.PI);
      
      if (isCurrentPlayer) {
        ctx.fillStyle = '#4F46E5'; // Your player - blue
        ctx.strokeStyle = '#FBBF24';
        ctx.lineWidth = 3;
      } else if (player.type === 'npc') {
        ctx.fillStyle = '#10B981'; // NPCs - green
        ctx.strokeStyle = '#059669';
        ctx.lineWidth = 2;
      } else {
        ctx.fillStyle = '#EF4444'; // Other players - red
        ctx.strokeStyle = '#DC2626';
        ctx.lineWidth = 2;
      }
      
      ctx.fill();
      ctx.stroke();
      
      // Draw speaking indicator
      if (player.speaking) {
        ctx.beginPath();
        ctx.arc(player.x, player.y, 25, 0, 2 * Math.PI);
        ctx.strokeStyle = '#10B981';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      
      // Draw proximity circle for voice range
      if (isCurrentPlayer) {
        ctx.beginPath();
        ctx.arc(player.x, player.y, 150, 0, 2 * Math.PI);
        ctx.strokeStyle = 'rgba(79, 70, 229, 0.3)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      
      // Draw name tag
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(player.name, player.x, player.y - 25);
      
      // Draw distance indicator for nearby players
      if (!isCurrentPlayer && distance < 150) {
        const volume = calculateVoiceVolume(distance);
        ctx.fillStyle = `rgba(16, 185, 129, ${volume})`;
        ctx.fillRect(player.x - 20, player.y + 20, 40 * volume, 4);
      }
      
      ctx.restore();
    });

    // Draw movement target
    if (targetPosition) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(targetPosition.x, targetPosition.y, 8, 0, 2 * Math.PI);
      ctx.fillStyle = 'rgba(251, 191, 36, 0.7)';
      ctx.fill();
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
    };

    draw();
  }, [room, playerPosition, targetPosition, address, worldType]);

  // Handle canvas click for movement
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setTargetPosition({ x, y });
    setIsMoving(true);
  };


  // Animation loop
  useEffect(() => {
    const animate = () => {
      // Update player position if moving
      if (targetPosition && isMoving) {
        setPlayerPosition(current => {
          const dx = targetPosition.x - current.x;
          const dy = targetPosition.y - current.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 3) {
            setIsMoving(false);
            setTargetPosition(null);
            return targetPosition;
          }

          const speed = 2;
          const moveX = (dx / distance) * speed;
          const moveY = (dy / distance) * speed;

          return {
            x: current.x + moveX,
            y: current.y + moveY
          };
        });
      }
      
      // Continue animation
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [targetPosition, isMoving]); // Simplified dependencies

  // Join room and get initial state
  useEffect(() => {
    const joinRoom = async () => {
      if (!address) return;
      
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/rooms/${room.id}/join`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userId: address,
            username: `Player_${address.slice(-8)}`,
            x: playerPosition.x,
            y: playerPosition.y
          })
        });
        
        const data = await response.json();
        if (data.success) {
          console.log('Successfully joined room:', data.room.name);
        }
      } catch (error) {
        console.error('Failed to join room:', error);
      }
    };
    
    joinRoom();
  }, [room.id, address, playerPosition.x, playerPosition.y]);

  // Update nearby players for spatial audio
  useEffect(() => {
    const nearby = (room.participants || []).filter(player => {
      if (player.id === address) return false;
      const distance = calculateDistance(playerPosition, player);
      return distance < 150;
    });
    setNearbyPlayers(nearby);
  }, [room.participants, playerPosition, address]);

  // Voice recording controls
  const startVoiceRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      
      mediaRecorder.ondataavailable = (event) => {
        // In a real implementation, you'd send this to other players
        console.log('Voice data:', event.data);
      };
      
      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start(100);
      setIsRecording(true);
    } catch (error) {
      console.error('Failed to start voice recording:', error);
    }
  };

  const stopVoiceRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white">
      {/* Header */}
      <div className="flex justify-between items-center p-4 bg-gray-800 border-b border-gray-700">
        <div>
          <h1 className="text-xl font-bold">{room.name}</h1>
          <p className="text-sm text-gray-400">{room.description}</p>
        </div>
        <button
          onClick={onLeave}
          className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
        >
          Leave World
        </button>
      </div>

      {/* Main game area */}
      <div className="flex-1 flex">
        {/* Game world canvas */}
        <div className="flex-1 relative">
          <canvas
            ref={canvasRef}
            width={800}
            height={600}
            className="border border-gray-600 cursor-pointer bg-gray-800"
            onClick={handleCanvasClick}
          />
          
          {/* Game instructions */}
          <div className="absolute top-4 left-4 bg-black bg-opacity-50 p-3 rounded-lg">
            <p className="text-sm text-gray-300">🖱️ Click to move</p>
            <p className="text-sm text-gray-300">🎤 Hold Space to talk</p>
            <p className="text-sm text-gray-300">🔊 Get closer to hear others</p>
          </div>
        </div>

        {/* Side panel */}
        <div className="w-80 bg-gray-800 p-4 border-l border-gray-700">
          {/* Voice controls */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-3">🎤 Voice Controls</h3>
            <div className="space-y-2">
              <button
                onMouseDown={startVoiceRecording}
                onMouseUp={stopVoiceRecording}
                className={`w-full p-3 rounded-lg font-medium transition-all ${
                  isRecording 
                    ? 'bg-red-600 text-white animate-pulse' 
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                {isRecording ? '🔴 Speaking...' : '🎤 Hold to Talk'}
              </button>
              
              <button
                onClick={() => setIsMuted(!isMuted)}
                className={`w-full p-2 rounded-lg transition-colors ${
                  isMuted 
                    ? 'bg-red-600 hover:bg-red-700' 
                    : 'bg-gray-600 hover:bg-gray-700'
                }`}
              >
                {isMuted ? '🔇 Unmute' : '🔊 Mute'}
              </button>
            </div>
          </div>

          {/* Players list */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-3">
              👥 Players ({room.participants?.length || 0}/{room.maxParticipants})
            </h3>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {(room.participants || []).map((player) => {
                const distance = calculateDistance(playerPosition, player);
                const volume = calculateVoiceVolume(distance);
                const isYou = player.id === address;
                
                return (
                  <div 
                    key={player.id} 
                    className={`p-2 rounded-lg flex items-center justify-between ${
                      isYou ? 'bg-blue-900' : player.type === 'npc' ? 'bg-green-900' : 'bg-gray-700'
                    }`}
                  >
                    <div>
                      <span className="font-medium">
                        {player.name} {isYou && '(You)'}
                      </span>
                      {player.type === 'npc' && (
                        <span className="text-xs text-green-400 ml-2">NPC</span>
                      )}
                    </div>
                    {!isYou && (
                      <div className="flex items-center space-x-2">
                        <div className="text-xs text-gray-400">
                          {Math.round(distance)}px
                        </div>
                        {volume > 0 && (
                          <div className="w-6 h-2 bg-gray-600 rounded">
                            <div 
                              className="h-full bg-green-400 rounded"
                              style={{ width: `${volume * 100}%` }}
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Nearby players */}
          {nearbyPlayers.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-3">🔊 Nearby Voices</h3>
              <div className="space-y-1">
                {nearbyPlayers.map((player) => {
                  const distance = calculateDistance(playerPosition, player);
                  const volume = calculateVoiceVolume(distance);
                  
                  return (
                    <div key={player.id} className="flex items-center justify-between text-sm">
                      <span>{player.name}</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-8 h-1 bg-gray-600 rounded">
                          <div 
                            className="h-full bg-green-400 rounded"
                            style={{ width: `${volume * 100}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-400">{Math.round(volume * 100)}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}